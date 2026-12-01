import { Link, router } from 'expo-router';
import { Pressable, StyleSheet, Text } from 'react-native';
import { Screen } from '@/components/Screen';
import { ScreenTitle } from '@/components/ScreenTitle';
import { colors, font, radius, spacing } from '@/theme/theme';

export default function TodayScreen() {
  return (
    <Screen>
      <ScreenTitle title="Today" subtitle="Dashboard arrives in Phase 5." />

      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Open SOS craving support"
        onPress={() => router.push('/sos')}
        style={({ pressed }) => [styles.sos, pressed && styles.pressed]}
      >
        <Text style={styles.sosText}>SOS</Text>
      </Pressable>

      <Link href="/milestones" style={styles.link}>
        Go to Milestones (a Link component)
      </Link>
    </Screen>
  );
}

const styles = StyleSheet.create({
  sos: {
    alignSelf: 'center',
    width: 160,
    height: 160,
    borderRadius: radius.pill,
    backgroundColor: colors.sos,
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: spacing.xl,
  },
  pressed: {
    opacity: 0.8,
  },
  sosText: {
    color: '#FFFFFF',
    fontSize: 36,
    fontWeight: '900',
    letterSpacing: 2,
  },
  link: {
    color: colors.primary,
    fontSize: font.body,
    textAlign: 'center',
  },
});
