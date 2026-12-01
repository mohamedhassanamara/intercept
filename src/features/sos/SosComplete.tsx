import { router } from "expo-router";
import { StyleSheet, Text, View } from "react-native";
import { PrimaryButton } from "@/components/PrimaryButton";
import { colors, font, spacing } from "@/theme/theme";

type SosCompleteProps = {
  stroop: { correct: number; total: number };
  releases: number;
  onRestart: () => void;
};

export function SosComplete({ stroop, releases, onRestart }: SosCompleteProps) {
  return (
    <View style={styles.wrap}>
      <Text
        style={styles.emoji}
        accessibilityElementsHidden
        importantForAccessibility="no"
      >
        🌊
      </Text>
      <Text style={styles.title} accessibilityRole="header">
        You rode the wave.
      </Text>
      <Text style={styles.body}>
        One more craving resisted. It's in your log.
      </Text>
      {stroop.total > 0 ? (
        <Text style={styles.stat}>
          Focus game: {stroop.correct} of {stroop.total} correct
        </Text>
      ) : null}
      <Text style={styles.stat}>
        Anchor released {releases} {releases === 1 ? "time" : "times"}
      </Text>
      <View style={styles.actions}>
        <PrimaryButton title="Back to Today" onPress={() => router.back()} />
        <PrimaryButton
          variant="secondary"
          title="Still craving? Another round"
          onPress={onRestart}
        />
        <Text
          accessibilityRole="button"
          style={{
            color: colors.textMuted,
            fontSize: font.small,
            textAlign: "center",
            marginTop: spacing.sm,
          }}
          onPress={() => router.replace("/slip")}
        >
          I slipped anyway
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flex: 1,
    justifyContent: "center",
    gap: spacing.md,
  },
  emoji: {
    fontSize: 56,
    textAlign: "center",
  },
  title: {
    color: colors.text,
    fontSize: 32,
    fontWeight: "800",
    textAlign: "center",
  },
  body: {
    color: colors.textMuted,
    fontSize: font.body,
    textAlign: "center",
  },
  stat: {
    color: colors.text,
    fontSize: font.small,
    textAlign: "center",
  },
  actions: {
    gap: spacing.md,
    marginTop: spacing.xl,
  },
});
