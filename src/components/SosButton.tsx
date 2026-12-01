import { useEffect } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import { colors } from '@/theme/theme';

const SIZE = 150;

export function SosButton({ onPress }: { onPress: () => void }) {
  const reduceMotion = useReducedMotion();
  const pulse = useSharedValue(0);

  useEffect(() => {
    if (reduceMotion) {
      cancelAnimation(pulse);
      pulse.value = 0;
      return;
    }
    // 0 → 1 over 1.6 s, then jump back to 0 and repeat forever (-1).
    pulse.value = withRepeat(withTiming(1, { duration: 1600, easing: Easing.out(Easing.quad) }), -1, false);
    return () => cancelAnimation(pulse);
  }, [reduceMotion, pulse]);

  // The halo grows and fades out.
  const haloStyle = useAnimatedStyle(() => ({
    opacity: 0.5 * (1 - pulse.value),
    transform: [{ scale: 1 + pulse.value * 0.5 }],
  }));

  // The button itself "breathes" slightly at the middle of each pulse.
  const coreStyle = useAnimatedStyle(() => ({
    transform: [{ scale: 1 + 0.04 * Math.sin(pulse.value * Math.PI) }],
  }));

  return (
    <View style={styles.wrap}>
      <Animated.View style={[styles.halo, haloStyle]} />
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="SOS. Start a 3-minute craving session"
        onPress={onPress}
      >
        <Animated.View style={[styles.core, coreStyle]}>
          <Text style={styles.sos}>SOS</Text>
          <Text style={styles.sub}>Ride the wave</Text>
        </Animated.View>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignSelf: 'center',
    width: SIZE * 1.6,
    height: SIZE * 1.6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  halo: {
    position: 'absolute',
    width: SIZE,
    height: SIZE,
    borderRadius: SIZE / 2,
    backgroundColor: colors.sos,
    pointerEvents: 'none',
  },
  core: {
    width: SIZE,
    height: SIZE,
    borderRadius: SIZE / 2,
    backgroundColor: colors.sos,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sos: {
    color: '#FFFFFF',
    fontSize: 38,
    fontWeight: '900',
    letterSpacing: 3,
  },
  sub: {
    color: '#FFE4E4',
    fontSize: 13,
    fontWeight: '600',
  },
});
