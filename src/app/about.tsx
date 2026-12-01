import Constants from 'expo-constants';
import { router } from 'expo-router';
import { Linking, Pressable, StyleSheet, Text } from 'react-native';
import { Screen } from '@/components/Screen';
import { ScreenTitle } from '@/components/ScreenTitle';
import { Section } from '@/components/Section';
import { NHS_TIMELINE, WHO_BENEFITS } from '@/domain/milestones';
import { colors, font, spacing } from '@/theme/theme';

const SOURCES = [
  WHO_BENEFITS,
  NHS_TIMELINE,
  {
    name: 'NHS Better Health: Understand your smoking triggers and cravings',
    url: 'https://www.nhs.uk/better-health/quit-smoking/staying-smoke-free/understand-your-smoking-triggers-and-cravings/',
  },
  {
    name: 'Balban et al. (2023), Brief structured respiration practices enhance mood and reduce physiological arousal, Cell Reports Medicine',
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC9873947',
  },
] as const;

function Paragraph({ children }: { children: string }) {
  return <Text style={styles.body}>{children}</Text>;
}

export default function AboutScreen() {
  const version = Constants.expoConfig?.version ?? 'dev';

  return (
    <Screen>
      <Pressable accessibilityRole="button" onPress={() => router.back()} hitSlop={12}>
        <Text style={styles.back}>‹ Back</Text>
      </Pressable>
      <ScreenTitle title="About Intercept" subtitle={`Version ${version}`} />

      <Section title="Health disclaimer">
        <Paragraph>
          Intercept is a self-help support tool. It is not medical treatment, it does not diagnose anything, and it
          does not replace advice from a doctor, pharmacist or stop-smoking service.
        </Paragraph>
        <Paragraph>
          Health milestones are general information from public health bodies about people who stop smoking. They
          are averages, not predictions about your body.
        </Paragraph>
        <Paragraph>
          If you feel unwell, have chest pain or trouble breathing, or feel unsafe, contact a health professional or
          your local emergency number.
        </Paragraph>
      </Section>

      <Section title="Getting more support">
        <Paragraph>
          Quitting is easier with help. A pharmacist, your doctor or a local stop-smoking service can talk you
          through support options, including medicines that reduce cravings.
        </Paragraph>
      </Section>

      <Section title="How the numbers work">
        <Paragraph>Smoke-free time counts from your quit time and never resets.</Paragraph>
        <Paragraph>
          Cigarettes avoided = your usual cigarettes per day × days since your quit time, minus cigarettes logged in
          slips. Money saved = cigarettes avoided × (pack price ÷ cigarettes per pack).
        </Paragraph>
        <Paragraph>
          Smoke-free % = 1 − cigarettes smoked ÷ cigarettes you would have smoked (at least one day's worth), rounded
          down. Cravings resisted = resisted urges ÷ (resisted urges + slips).
        </Paragraph>
        <Paragraph>
          The 3-minute SOS session is a design choice: public health guidance says cravings usually pass within a
          few minutes. The breathing exercise is based on cyclic sighing, studied for stress, not specifically for
          smoking.
        </Paragraph>
      </Section>

      <Section title="Sources">
        {SOURCES.map((source) => (
          <Text
            key={source.url}
            accessibilityRole="link"
            style={styles.link}
            onPress={() => void Linking.openURL(source.url)}
          >
            {source.name} ↗
          </Text>
        ))}
      </Section>

      <Section title="Privacy">
        <Paragraph>
          Everything stays on this phone: settings, logs, your voice note and selfies. Intercept has no account, no
          server, no analytics and no ads, and it makes no network requests of its own.
        </Paragraph>
        <Paragraph>
          Uninstalling the app deletes all of its data, including your voice note and selfies. Settings → Delete all
          data removes it without uninstalling.
        </Paragraph>
      </Section>
    </Screen>
  );
}

const styles = StyleSheet.create({
  back: {
    color: colors.primary,
    fontSize: font.body,
  },
  body: {
    color: colors.text,
    fontSize: font.body,
    lineHeight: 23,
  },
  link: {
    color: colors.primary,
    fontSize: font.small,
    lineHeight: 20,
    textDecorationLine: 'underline',
    marginBottom: spacing.xs,
  },
});
