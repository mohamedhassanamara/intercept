import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { G, Line, Rect, Text as SvgText } from 'react-native-svg';
import type { DayBucket } from '@/domain/analytics';
import { colors, font, spacing } from '@/theme/theme';

const HEIGHT = 190;
const PAD_LEFT = 28;
const PAD_TOP = 8;
const PAD_BOTTOM = 22;

export function TrendChart({ buckets }: { buckets: DayBucket[] }) {
  const [width, setWidth] = useState(0);

  const max = Math.max(1, ...buckets.map((b) => b.resisted + b.slips));
  const plotWidth = Math.max(0, width - PAD_LEFT);
  const plotHeight = HEIGHT - PAD_TOP - PAD_BOTTOM;
  const base = PAD_TOP + plotHeight;
  const slot = buckets.length > 0 ? plotWidth / buckets.length : 0;
  const barWidth = Math.max(1, slot * 0.7);
  const labelEvery = Math.max(1, Math.ceil(buckets.length / 7));
  const ticks = Array.from(new Set([0, Math.ceil(max / 2), max]));
  const total = buckets.reduce((sum, b) => sum + b.resisted + b.slips, 0);

  return (
    <View
      onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
      accessible
      accessibilityLabel={`Bar chart of daily cravings over ${buckets.length} days, ${total} in total`}
    >
      {width > 0 ? (
        <Svg width={width} height={HEIGHT}>
          {ticks.map((t) => {
            const y = base - (t / max) * plotHeight;
            return (
              <G key={`tick-${t}`}>
                <Line x1={PAD_LEFT} x2={width} y1={y} y2={y} stroke={colors.border} strokeWidth={1} />
                <SvgText x={PAD_LEFT - 6} y={y + 4} fontSize={10} fill={colors.textMuted} textAnchor="end">
                  {String(t)}
                </SvgText>
              </G>
            );
          })}
          {buckets.map((b, i) => {
            const x = PAD_LEFT + i * slot + (slot - barWidth) / 2;
            const resistedHeight = (b.resisted / max) * plotHeight;
            const slipHeight = (b.slips / max) * plotHeight;
            return (
              <G key={b.dayStart}>
                <Rect x={x} y={base - resistedHeight} width={barWidth} height={resistedHeight} fill={colors.primary} />
                <Rect
                  x={x}
                  y={base - resistedHeight - slipHeight}
                  width={barWidth}
                  height={slipHeight}
                  fill={colors.warning}
                />
                {i % labelEvery === 0 ? (
                  <SvgText x={x + barWidth / 2} y={HEIGHT - 6} fontSize={10} fill={colors.textMuted} textAnchor="middle">
                    {b.label}
                  </SvgText>
                ) : null}
              </G>
            );
          })}
        </Svg>
      ) : (
        <View style={{ height: HEIGHT }} />
      )}
      <View style={styles.legend}>
        <View style={[styles.swatch, { backgroundColor: colors.primary }]} />
        <Text style={styles.legendText}>Resisted</Text>
        <View style={[styles.swatch, { backgroundColor: colors.warning }]} />
        <Text style={styles.legendText}>Slips</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  legend: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
  swatch: {
    width: 10,
    height: 10,
    borderRadius: 2,
  },
  legendText: {
    color: colors.textMuted,
    fontSize: font.small,
    marginRight: spacing.md,
  },
});
