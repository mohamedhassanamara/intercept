import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { useNotificationTaps, useReminderSync } from '@/hooks/useReminders';
import { configureNotificationHandler } from '@/services/notifications';
import { useAppStore } from '@/store/useAppStore';
import { colors, font, spacing } from '@/theme/theme';

// Module scope: runs once when the JS bundle loads, before any notification arrives.
configureNotificationHandler();

export default function RootLayout() {
  const ready = useAppStore((s) => s.ready);
  const error = useAppStore((s) => s.error);
  const boot = useAppStore((s) => s.boot);
  const onboarded = useAppStore((s) => s.settings?.onboarded ?? false);

  useReminderSync();
  useNotificationTaps();

  useEffect(() => {
    void boot();
  }, [boot]);

  if (error) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorTitle}>Could not open local data</Text>
        <Text style={styles.errorDetail}>{error}</Text>
      </View>
    );
  }

  if (!ready) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={colors.primary} size="large" />
      </View>
    );
  }

  return (
    <>
      <StatusBar style="light" />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.bg } }}>
        <Stack.Protected guard={onboarded}>
          <Stack.Screen name="(tabs)" />
          <Stack.Screen
            name="sos"
            options={{ presentation: 'fullScreenModal', animation: 'fade', gestureEnabled: false }}
          />
          <Stack.Screen name="selfie/[milestoneId]" options={{ presentation: 'fullScreenModal' }} />
          <Stack.Screen name="slip" options={{ presentation: 'modal' }} />
        </Stack.Protected>
        <Stack.Protected guard={!onboarded}>
          <Stack.Screen name="onboarding" />
        </Stack.Protected>
        <Stack.Screen name="about" />
      </Stack>
    </>
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.bg,
    padding: spacing.xl,
    gap: spacing.md,
  },
  errorTitle: {
    color: colors.danger,
    fontSize: font.title,
    fontWeight: '700',
  },
  errorDetail: {
    color: colors.textMuted,
    fontSize: font.small,
    textAlign: 'center',
  },
});
