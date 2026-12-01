import { useEffect, useState } from 'react';
import type { BreathStep } from '@/domain/sos';
import * as haptics from '@/services/haptics';

// Walks through `steps` forever while `active` is true, vibrating at each step.
export function useBreathingCycle(active: boolean, steps: readonly BreathStep[]) {
  const [index, setIndex] = useState(0);

  // Modulo keeps the index valid even if `steps` is swapped for a shorter list.
  const safeIndex = index % steps.length;

  useEffect(() => {
    setIndex(0);
  }, [steps]);

  useEffect(() => {
    if (!active) return;
    const step = steps[safeIndex];
    haptics.breathStep(step.kind);
    const id = setTimeout(() => setIndex((i) => (i + 1) % steps.length), step.durationMs);
    return () => clearTimeout(id);
  }, [active, safeIndex, steps]);

  return { step: steps[safeIndex], index: safeIndex };
}
