import { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import type { BreathStep } from '@/domain/sos';
import { colors, font, spacing } from '@/theme/theme';

const SIZE = 260;

export function BreathingCircle({ step }: { step: BreathStep }) {
  const reduceMotion = useReducedMotion();
  const scale = useSharedValue(0.45);

  useEffect(() => {
    scale.value = withTiming(step.scale, {
      duration: reduceMotion ? 0 : step.durationMs,
      easing: step.kind === 'exhale' ? Easing.inOut(Easing.sin) : Easing.out(Easing.quad),
    });
  }, [step, reduceMotion, scale]);

  const circleStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    opacity: 0.55 + scale.value * 0.45,
  }));

  return (
    <View style={styles.wrap}>
      <View style={styles.frame}>
        <View style={styles.outline} />
        <Animated.View style={[styles.circle, circleStyle]} />
      </View>
      <Text style={styles.label} accessibilityLiveRegion="polite" accessibilityRole="text">
        {step.label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    gap: spacing.xl,
  },
  frame: {
    width: SIZE,
    height: SIZE,
    alignItems: 'center',
    justifyContent: 'center',
  },
  outline: {
    position: 'absolute',
    width: SIZE,
    height: SIZE,
    borderRadius: SIZE / 2,
    borderWidth: 2,
    borderColor: colors.border,
  },
  circle: {
    width: SIZE,
    height: SIZE,
    borderRadius: SIZE / 2,
    backgroundColor: colors.primaryDim,
    borderWidth: 3,
    borderColor: colors.primary,
  },
  label: {
    color: colors.text,
    fontSize: font.title,
    fontWeight: '600',
    textAlign: 'center',
  },
});
