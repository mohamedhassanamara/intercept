import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { reminderTime } from '@/domain/reminders';
import type { DangerWindow } from '@/domain/types';

export const DANGER_CHANNEL_ID = 'danger-windows';
const ID_PREFIX = 'danger-';

export function configureNotificationHandler(): void {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldPlaySound: false,
      shouldSetBadge: false,
      shouldShowBanner: true,
      shouldShowList: true,
    }),
  });
}

async function ensureAndroidChannel(): Promise<void> {
  if (Platform.OS !== 'android') return;
  await Notifications.setNotificationChannelAsync(DANGER_CHANNEL_ID, {
    name: 'Danger window reminders',
    description: 'A heads-up 10 minutes before the times you usually smoke.',
    importance: Notifications.AndroidImportance.DEFAULT,
  });
}

export async function requestReminderPermission(): Promise<{ granted: boolean; canAskAgain: boolean }> {
  await ensureAndroidChannel(); // must exist before the Android 13+ prompt
  const current = await Notifications.getPermissionsAsync();
  if (current.granted) return { granted: true, canAskAgain: true };
  const asked = await Notifications.requestPermissionsAsync();
  return { granted: asked.granted, canAskAgain: asked.canAskAgain };
}

export async function cancelDangerWindowReminders(): Promise<void> {
  const scheduled = await Notifications.getAllScheduledNotificationsAsync();
  await Promise.all(
    scheduled
      .filter((n) => n.identifier.startsWith(ID_PREFIX))
      .map((n) => Notifications.cancelScheduledNotificationAsync(n.identifier)),
  );
}

// Cancel ours, then schedule the current set. Safe to call any number of times.
export async function syncDangerWindowReminders(windows: readonly DangerWindow[], enabled: boolean): Promise<number> {
  await cancelDangerWindowReminders();
  if (!enabled) return 0;
  const permission = await Notifications.getPermissionsAsync();
  if (!permission.granted) return 0;
  await ensureAndroidChannel();

  let count = 0;
  for (const window of windows) {
    if (!window.enabled) continue;
    const { hour, minute } = reminderTime(window);
    await Notifications.scheduleNotificationAsync({
      identifier: `${ID_PREFIX}${window.id}`,
      content: {
        title: `${window.label} in 10 minutes`,
        body: 'A craving wave may rise soon. Tap to open a 3-minute SOS session.',
        data: { url: '/sos' },
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DAILY,
        hour,
        minute,
        channelId: DANGER_CHANNEL_ID,
      },
    });
    count += 1;
  }
  return count;
}

// Development helper: fires once after 5 seconds.
export async function sendTestReminder(): Promise<void> {
  await ensureAndroidChannel();
  await Notifications.scheduleNotificationAsync({
    content: {
      title: 'Test reminder',
      body: 'Tap to open SOS.',
      data: { url: '/sos' },
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
      seconds: 5,
      channelId: DANGER_CHANNEL_ID,
    },
  });
}
