import * as Notifications from 'expo-notifications';
import { router } from 'expo-router';
import { useEffect } from 'react';
import type { DangerWindow } from '@/domain/types';
import { cancelDangerWindowReminders, syncDangerWindowReminders } from '@/services/notifications';
import { useAppStore } from '@/store/useAppStore';

// Keeps scheduled reminders in line with settings, whatever screen changed them.
export function useReminderSync(): void {
  const onboarded = useAppStore((s) => s.settings?.onboarded ?? false);
  const enabled = useAppStore((s) => s.settings?.remindersEnabled ?? false);
  // A string key: re-run only when the windows' content changes, not their array identity.
  const windowsKey = useAppStore((s) => JSON.stringify(s.settings?.dangerWindows ?? []));

  useEffect(() => {
    if (!onboarded) {
      void cancelDangerWindowReminders().catch(() => {});
      return;
    }
    const windows = JSON.parse(windowsKey) as DangerWindow[];
    void syncDangerWindowReminders(windows, enabled).catch(() => {});
  }, [onboarded, enabled, windowsKey]);
}

// Opens SOS when the user taps a reminder while the app is running or in the background.
export function useNotificationTaps(): void {
  useEffect(() => {
    const sub = Notifications.addNotificationResponseReceivedListener((response) => {
      if (response.notification.request.content.data?.url === '/sos') {
        router.push('/sos');
      }
    });
    return () => sub.remove();
  }, []);
}
