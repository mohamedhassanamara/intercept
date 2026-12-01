import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import Animated, { interpolateColor, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import * as haptics from '@/services/haptics';
import { colors, font, radius, spacing } from '@/theme/theme';

type HoldAnchorProps = {
  onRelease: () => void;
};

export function HoldAnchor({ onRelease }: HoldAnchorProps) {
  const [holding, setHolding] = useState(false);
  const fill = useSharedValue(0);

  useEffect(() => {
    fill.value = withTiming(holding ? 1 : 0, { duration: 250 });
  }, [holding, fill]);

  const anchorStyle = useAnimatedStyle(() => ({
    transform: [{ scale: 0.94 + fill.value * 0.06 }],
    borderColor: interpolateColor(fill.value, [0, 1], [colors.border, colors.primary]),
    backgroundColor: interpolateColor(fill.value, [0, 1], [colors.surface, colors.primaryDim]),
  }));

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Ride the wave anchor"
      accessibilityHint="Optional. Press and hold with your thumb while the session runs."
      accessibilityState={{ selected: holding }}
      onPressIn={() => {
        setHolding(true);
        haptics.tap();
      }}
      onPressOut={() => {
        setHolding(false);
        haptics.anchorReleased();
        onRelease();
      }}
    >
      <Animated.View style={[styles.anchor, anchorStyle]}>
        <Text style={[styles.text, holding && styles.textHolding]}>
          {holding ? 'Riding the wave…' : 'Press & hold to ride the wave'}
        </Text>
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  anchor: {
    borderWidth: 2,
    borderRadius: radius.pill,
    paddingVertical: spacing.lg,
    paddingHorizontal: spacing.xl,
    alignItems: 'center',
    minHeight: 64,
    justifyContent: 'center',
  },
  text: {
    color: colors.textMuted,
    fontSize: font.body,
    fontWeight: '700',
  },
  textHolding: {
    color: colors.primary,
  },
});
