import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { colors } from '@/theme/theme';

// The root layout wraps every screen. A Stack is like Navigator with push/pop.
// We hide the native header and draw our own titles, so the look is identical
// on Android and on iOS (where SDK 58 headers default to transparent glass).
export default function RootLayout() {
  return (
    <>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.bg },
        }}
      />
    </>
  );
}
