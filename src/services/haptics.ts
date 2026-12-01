import * as Haptics from 'expo-haptics';
import type { BreathStepKind } from '@/domain/sos';

// One place for every vibration, so a future "disable haptics" setting is one `if`.
function safe(promise: Promise<void>): void {
  promise.catch(() => {
    // Haptics can be unavailable (emulator, iOS Low Power Mode). Never crash for it.
  });
}

export function breathStep(kind: BreathStepKind): void {
  switch (kind) {
    case 'inhale':
      safe(Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light));
      break;
    case 'topUp':
      safe(Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium));
      break;
    case 'exhale':
      safe(Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Soft));
      break;
    case 'hold':
      safe(Haptics.selectionAsync());
      break;
  }
}

export function phaseChanged(): void {
  safe(Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success));
}

export function anchorReleased(): void {
  safe(Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning));
}

export function tap(): void {
  safe(Haptics.selectionAsync());
}

export function sessionComplete(): void {
  safe(Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success));
}
