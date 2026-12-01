import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { StatCard } from "@/components/StatCard";
import { colors, font, radius, spacing } from "@/theme/theme";

export default function HelloScreen() {
  // useState returns [currentValue, setterFunction].
  const [urges, setUrges] = useState<number>(0);

  // Plain variables are recomputed on every render. No need to store them in state.
  const word = urges === 1 ? "urge" : "urges";

  const minutesRidden = urges * 3;

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.container}>
        <Text style={styles.title}>Intercept</Text>
        <Text style={styles.subtitle}>
          Phase 1: components, props and state
        </Text>
        // replace the row
        <View style={styles.row}>
          <StatCard
            label="Urges resisted"
            value={String(urges)}
            hint={`You rode ${urges} ${word}.`}
          />
          <StatCard label="Minutes ridden" value={String(minutesRidden)} />
        </View>
        <Pressable
          accessibilityRole="button"
          onPress={() => setUrges((n) => n + 1)}
          style={({ pressed }) => [
            styles.button,
            pressed && styles.buttonPressed,
          ]}
        >
          <Text style={styles.buttonText}>I resisted an urge</Text>
        </Pressable>
        // under the main Pressable
        <Pressable accessibilityRole="button" onPress={() => setUrges(0)}>
          <Text style={styles.subtitle}>Reset</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  container: {
    flex: 1,
    padding: spacing.xl,
    gap: spacing.lg,
  },
  title: {
    color: colors.text,
    fontSize: font.hero,
    fontWeight: "800",
  },
  subtitle: {
    color: colors.textMuted,
    fontSize: font.body,
  },
  row: {
    flexDirection: "row",
    gap: spacing.md,
  },
  button: {
    backgroundColor: colors.primary,
    borderRadius: radius.pill,
    paddingVertical: spacing.lg,
    alignItems: "center",
  },
  buttonPressed: {
    opacity: 0.7,
  },
  buttonText: {
    color: colors.onPrimary,
    fontSize: font.body,
    fontWeight: "700",
  },
});
