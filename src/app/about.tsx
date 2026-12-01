import { router } from 'expo-router';
import { Pressable, Text } from 'react-native';
import { Screen } from '@/components/Screen';
import { ScreenTitle } from '@/components/ScreenTitle';
import { colors } from '@/theme/theme';

export default function AboutScreen() {
  return (
    <Screen>
      <Pressable accessibilityRole="button" onPress={() => router.back()}>
        <Text style={{ color: colors.primary }}>‹ Back</Text>
      </Pressable>
      <ScreenTitle title="About Intercept" subtitle="Disclaimer and sources arrive in Phase 14." />
    </Screen>
  );
}
