import { router } from "expo-router";
import { useKeepAwake } from "expo-keep-awake";
import { useEffect, useState } from "react";
import {
  Alert,
  BackHandler,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { ChoiceChips } from "@/components/ChoiceChips";
import {
  PHYSIOLOGICAL_SIGH,
  SOS_TOTAL_MS,
  BOX_BREATHING,
  sosPhaseAt,
} from "@/domain/sos";
import { BreathingCircle } from "@/features/sos/BreathingCircle";
import { SosProgressBar } from "@/features/sos/SosProgressBar";
import { useBreathingCycle } from "@/features/sos/useBreathingCycle";
import { useSosClock } from "@/features/sos/useSosClock";
import { colors, font, spacing } from "@/theme/theme";

function confirmLeave() {
  Alert.alert(
    "Leave this session?",
    "That's okay. This session won't be logged.",
    [
      { text: "Stay", style: "cancel" },
      { text: "Leave", onPress: () => router.back() },
    ],
  );
}

export default function SosScreen() {
  useKeepAwake();
  const { elapsedMs, done } = useSosClock(SOS_TOTAL_MS);
  const phase = sosPhaseAt(elapsedMs);
  const [pattern, setPattern] = useState<"Sigh" | "Box">("Sigh");
  const steps = pattern === "Sigh" ? PHYSIOLOGICAL_SIGH : BOX_BREATHING;
  const breathing = useBreathingCycle(phase === "breathe" && !done, steps);

  // Android hardware back: ask instead of closing instantly.
  useEffect(() => {
    const sub = BackHandler.addEventListener("hardwareBackPress", () => {
      confirmLeave();
      return true; // true = "I handled it", so the default back action is skipped
    });
    return () => sub.remove();
  }, []);

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.top}>
        <SosProgressBar elapsedMs={elapsedMs} />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Leave session"
          onPress={confirmLeave}
          hitSlop={12}
        >
          <Text style={styles.close}>✕</Text>
        </Pressable>
      </View>

      <View style={styles.stage}>
        {phase === "breathe" ? (
          <View style={{ alignItems: "center", gap: 24 }}>
            <ChoiceChips
              options={["Sigh", "Box"] as const}
              value={pattern}
              onChange={setPattern}
            />
            <BreathingCircle step={breathing.step} />
          </View>
        ) : (
          <Text style={styles.placeholder}>
            {done
              ? "Session complete (Phase 7 adds the summary)."
              : `Phase "${phase}" arrives in Phase 7.`}
          </Text>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.bg,
    paddingHorizontal: spacing.xl,
  },
  top: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: spacing.lg,
    paddingTop: spacing.md,
  },
  close: {
    color: colors.textMuted,
    fontSize: 22,
  },
  stage: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  placeholder: {
    color: colors.textMuted,
    fontSize: font.body,
    textAlign: "center",
  },
});
