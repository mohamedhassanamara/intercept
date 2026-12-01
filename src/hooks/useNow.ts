import { useEffect, useState } from 'react';
import { AppState } from 'react-native';

// Returns Date.now(), refreshed every `intervalMs` and immediately when the app
// returns to the foreground (timers are paused while the app is in the background).
export function useNow(intervalMs = 1_000): number {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const tick = () => setNow(Date.now());
    const id = setInterval(tick, intervalMs);
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') tick();
    });
    return () => {
      clearInterval(id);
      subscription.remove();
    };
  }, [intervalMs]);

  return now;
}
