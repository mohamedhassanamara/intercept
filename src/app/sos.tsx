import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, font, spacing } from '@/theme/theme';

export default function SosScreen() {
  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.center}>
        <Text style={styles.title}>Ride the wave</Text>
        <Text style={styles.body}>The 3-minute SOS session arrives in Phase 6.</Text>
      </View>
      <Pressable accessibilityRole="button" onPress={() => router.back()} style={styles.close}>
        <Text style={styles.closeText}>Close</Text>
      </Pressable>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.bg,
    padding: spacing.xl,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.md,
  },
  title: {
    color: colors.text,
    fontSize: 32,
    fontWeight: '800',
  },
  body: {
    color: colors.textMuted,
    fontSize: font.body,
    textAlign: 'center',
  },
  close: {
    alignSelf: 'center',
    padding: spacing.lg,
  },
  closeText: {
    color: colors.textMuted,
    fontSize: font.body,
  },
});
