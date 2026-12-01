import { useState } from 'react';
import { SosSession } from '@/features/sos/SosSession';

// Changing `key` remounts SosSession, so "Another round" restarts the clock,
// the breathing cycle, the game and the "logged once" guard with zero reset code.
export default function SosScreen() {
  const [runId, setRunId] = useState(0);
  return <SosSession key={runId} onRestart={() => setRunId((n) => n + 1)} />;
}
