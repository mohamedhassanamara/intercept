import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { HazardChart } from '@/components/charts/HazardChart';
import { TrendChart } from '@/components/charts/TrendChart';
import { ChoiceChips } from '@/components/ChoiceChips';
import { PrimaryButton } from '@/components/PrimaryButton';
import { Screen } from '@/components/Screen';
import { ScreenTitle } from '@/components/ScreenTitle';
import { Section } from '@/components/Section';
import { StatCard } from '@/components/StatCard';
import { dailyCounts, dangerHours, hourlyHazard, makeDemoEvents, peakHour, summarize } from '@/domain/analytics';
import { formatClock } from '@/domain/format';
import { useNow } from '@/hooks/useNow';
import { useAppStore } from '@/store/useAppStore';
import { colors, font, spacing } from '@/theme/theme';

const RANGES = ['7', '30', '90'] as const;
type Range = (typeof RANGES)[number];

export default function InsightsScreen() {
  const settings = useAppStore((s) => s.settings);
  const events = useAppStore((s) => s.events);
  const importEvents = useAppStore((s) => s.importEvents);
  const now = useNow(60_000);
  const [range, setRange] = useState<Range>('30');
  const [generating, setGenerating] = useState(false);

  if (!settings) return null;

  const buckets = dailyCounts(events, Number(range), now);
  const summary = summarize(buckets);
  const sinceMs = buckets.length > 0 ? buckets[0].dayStart : now;
  const hours = hourlyHazard(events, sinceMs);
  const peak = peakHour(hours);
  const covered = dangerHours(settings.dangerWindows);

  const peakText = peak
    ? `Most cravings hit between ${formatClock(peak.hour, 0)} and ${formatClock((peak.hour + 1) % 24, 0)} (${peak.total} in this period).`
    : 'Log a few cravings to see your daily pattern.';
  const suggestion =
    peak && !covered.has(peak.hour)
      ? 'That hour is not one of your danger windows. Add one in Settings to get a reminder before it.'
      : null;
  const resistedText =
    summary.resistedShare === null ? '–' : `${Math.floor(summary.resistedShare * 100)}%`;

  async function addDemoData() {
    setGenerating(true);
    try {
      await importEvents(makeDemoEvents(Date.now(), 90));
    } finally {
      setGenerating(false);
    }
  }

  return (
    <Screen>
      <ScreenTitle title="Insights" />
      <ChoiceChips options={RANGES} value={range} onChange={setRange} labelFor={(r) => `${r} days`} />

      <View style={styles.row}>
        <StatCard label="Cravings per day" value={summary.perDay.toFixed(1)} />
        <StatCard
          label="Resisted"
          value={resistedText}
          hint={`${summary.resisted} resisted · ${summary.slips} slips`}
        />
      </View>

      <Section title="Daily trend" description="Shorter bars over time mean cravings are fading.">
        <TrendChart buckets={buckets} />
      </Section>

      <Section
        title="When cravings hit"
        description="Cravings by hour of day in this period. Amber ticks mark your danger windows."
      >
        <HazardChart buckets={hours} dangerHours={covered} peakHour={peak ? peak.hour : null} />
        <Text style={styles.body}>{peakText}</Text>
        {suggestion ? <Text style={styles.suggestion}>{suggestion}</Text> : null}
      </Section>

      {__DEV__ ? (
        <Section title="Developer tools" description="Only visible in development builds.">
          <PrimaryButton
            variant="secondary"
            title={generating ? 'Generating…' : 'Add 90 days of demo data'}
            disabled={generating}
            onPress={() => void addDemoData()}
          />
        </Section>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  body: {
    color: colors.text,
    fontSize: font.body,
    lineHeight: 22,
  },
  suggestion: {
    color: colors.warning,
    fontSize: font.small,
    lineHeight: 19,
  },
});
