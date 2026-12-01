import { router } from "expo-router";
import { MILESTONES } from "@/domain/milestones";
import { DAY_MS } from "@/domain/time";
import { PrimaryButton } from "@/components/PrimaryButton";
import { Section } from "@/components/Section";
import { StyleSheet, Text, View } from "react-native";
import { NextMilestoneCard } from "@/components/NextMilestoneCard";
import { ProgressDial } from "@/components/ProgressDial";
import { Screen } from "@/components/Screen";
import { SosButton } from "@/components/SosButton";
import { StatCard } from "@/components/StatCard";
import { computeProgress, formatPercent } from "@/domain/calc";
import { formatDateTime, formatMoney } from "@/domain/format";
import { nextMilestone } from "@/domain/milestones";
import { formatElapsed } from "@/domain/time";
import { useNow } from "@/hooks/useNow";
import { useAppStore } from "@/store/useAppStore";
import { colors, font, spacing } from "@/theme/theme";

export default function TodayScreen() {
  const settings = useAppStore((s) => s.settings);
  const events = useAppStore((s) => s.events);
  const now = useNow(1_000);

  if (!settings) return null;


  const progress = computeProgress(settings, events, now);
  const packsNotBought = progress.avoidedCigarettes / settings.cigsPerPack;
  const perDaySaved =
    (settings.packPrice / settings.cigsPerPack) * settings.cigsPerDay;
  const milestone = nextMilestone(progress.elapsedMs);
  const resistedText =
    progress.cravingsFaced === 0
      ? "No cravings logged yet"
      : `${progress.resisted} of ${progress.cravingsFaced} cravings resisted`;
  const selfies = useAppStore.getState().selfies;
  const latest = [...MILESTONES].reverse().find((m) => m.offsetMs <= progress.elapsedMs);
  const showSelfiePrompt =
    latest !== undefined && !selfies[latest.id] && progress.elapsedMs - latest.offsetMs < 7 * DAY_MS;

  return (
    <Screen>
      <View style={styles.header}>
        <Text style={styles.kicker}>Smoke-free for</Text>
        <Text style={styles.timer} accessibilityRole="timer">
          {formatElapsed(progress.elapsedMs)}
        </Text>
        <Text style={styles.since}>
          since {formatDateTime(settings.quitAt)}
        </Text>
      </View>

      <View style={styles.row}>
        <StatCard
          label="Cigarettes avoided"
          value={String(Math.floor(progress.avoidedCigarettes))}
        />
        <StatCard
          label="Money saved"
          value={formatMoney(progress.moneySaved, settings.currency)}
        />
      </View>

      <View style={styles.row}>
        <StatCard label="Packs not bought" value={packsNotBought.toFixed(1)} />
        <StatCard
          label="Per day saved"
          value={formatMoney(perDaySaved, settings.currency)}
        />
      </View>

      <View style={styles.dialBlock}>
        <ProgressDial
          fraction={progress.smokeFreePct / 100}
          value={formatPercent(progress.smokeFreePct)}
          caption="Smoke-free"
        />
        <Text style={styles.resisted}>{resistedText}</Text>
      </View>

      {milestone ? (
        <NextMilestoneCard progress={milestone} />
      ) : (
        <Text style={styles.allDone}>
          Every milestone on the timeline is unlocked.
        </Text>
      )}

      {showSelfiePrompt && latest ? (
        <Section title={`You unlocked ${latest.label}`} description="Capture the moment with a milestone selfie?">
          <PrimaryButton
            variant="secondary"
            title="Open camera"
            onPress={() => router.push({ pathname: '/selfie/[milestoneId]', params: { milestoneId: latest.id } })}
          />
        </Section>
      ) : null}

      <SosButton onPress={() => router.push("/sos")} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    alignItems: "center",
    gap: spacing.xs,
    marginTop: spacing.sm,
  },
  kicker: {
    color: colors.textMuted,
    fontSize: font.small,
    textTransform: "uppercase",
    letterSpacing: 1.5,
  },
  timer: {
    color: colors.text,
    fontSize: font.hero,
    fontWeight: "800",
    fontVariant: ["tabular-nums"],
  },
  since: {
    color: colors.textMuted,
    fontSize: font.small,
  },
  row: {
    flexDirection: "row",
    gap: spacing.md,
  },
  dialBlock: {
    alignItems: "center",
    gap: spacing.sm,
  },
  resisted: {
    color: colors.textMuted,
    fontSize: font.body,
  },
  allDone: {
    color: colors.success,
    fontSize: font.body,
    textAlign: "center",
  },
});
