import { useEffect, useRef, useState } from 'react';

// Counts from 0 to totalMs using wall-clock time, ticking every 200 ms.
export function useSosClock(totalMs: number): { elapsedMs: number; done: boolean } {
  const startRef = useRef<number>(Date.now());
  const [elapsedMs, setElapsedMs] = useState(0);

  useEffect(() => {
    const id = setInterval(() => {
      const elapsed = Math.min(totalMs, Date.now() - startRef.current);
      setElapsedMs(elapsed);
      if (elapsed >= totalMs) clearInterval(id);
    }, 200);
    return () => clearInterval(id);
  }, [totalMs]);

  return { elapsedMs, done: elapsedMs >= totalMs };
}
