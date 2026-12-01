import { Screen } from '@/components/Screen';
import { ScreenTitle } from '@/components/ScreenTitle';
import { Link } from 'expo-router';

export default function SettingsScreen() {
  return (
    <Screen>
      <ScreenTitle title="Settings" subtitle="Editable settings arrive in Phase 4." />
      <Link href="/about" style={{ color: '#5EEAD4' }}>About and sources</Link>
    </Screen>
  );
}
