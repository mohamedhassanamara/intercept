import { useState } from "react";
import { View, Text } from "react-native";
import Svg, { G, Line, Rect, Text as SvgText } from "react-native-svg";
import type { HourBucket } from "@/domain/analytics";
import { pad2 } from "@/domain/format";
import { colors, font } from "@/theme/theme";

const HEIGHT = 170;
const PAD_TOP = 8;
const PAD_BOTTOM = 34; // room for danger-window ticks and hour labels

type HazardChartProps = {
  buckets: HourBucket[]; // exactly 24, hour 0..23
  dangerHours: Set<number>;
  peakHour: number | null;
};

export function HazardChart({
  buckets,
  dangerHours,
  peakHour,
}: HazardChartProps) {
  const [width, setWidth] = useState(0);

  const max = Math.max(1, ...buckets.map((b) => b.total));
  const plotHeight = HEIGHT - PAD_TOP - PAD_BOTTOM;
  const base = PAD_TOP + plotHeight;
  const slot = width / 24;
  const barWidth = Math.max(1, slot * 0.7);
  const label =
    peakHour === null
      ? "Hour of day chart with no cravings logged yet"
      : `Hour of day chart. The peak is at ${pad2(peakHour)}:00.`;
  const [selected, setSelected] = useState<number | null>(null);
  const selectedBucket = selected === null ? null : buckets[selected];

  return (
    <View
      onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
      accessible
      accessibilityLabel={label}
    >
      {width > 0 ? (
        <Svg width={width} height={HEIGHT}>
          <Line
            x1={0}
            x2={width}
            y1={base}
            y2={base}
            stroke={colors.border}
            strokeWidth={1}
          />
          {buckets.map((b) => {
            const x = b.hour * slot + (slot - barWidth) / 2;
            const h = (b.total / max) * plotHeight;
            const isPeak = b.hour === peakHour;
            return (
              <G key={b.hour}>
                <Rect
                  x={x}
                  y={base - h}
                  width={barWidth}
                  height={h}
                  rx={2}
                  fill={
                    isPeak || b.hour === selected
                      ? colors.primary
                      : colors.primaryDim
                  }
                />
                {dangerHours.has(b.hour) ? (
                  <Rect
                    x={x}
                    y={base + 4}
                    width={barWidth}
                    height={4}
                    rx={1}
                    fill={colors.warning}
                  />
                ) : null}
                {b.hour % 6 === 0 ? (
                  <SvgText
                    x={x + barWidth / 2}
                    y={HEIGHT - 6}
                    fontSize={10}
                    fill={colors.textMuted}
                    textAnchor="middle"
                  >
                    {`${pad2(b.hour)}:00`}
                  </SvgText>
                ) : null}
                <Rect
                  x={b.hour * slot}
                  y={0}
                  width={slot}
                  height={base}
                  fill="transparent"
                  onPress={() =>
                    setSelected((s) => (s === b.hour ? null : b.hour))
                  }
                />
              </G>
            );
          })}
        </Svg>
      ) : (
        <View style={{ height: HEIGHT }} />
      )}
      {selectedBucket ? (
        <Text
          style={{ color: colors.text, fontSize: font.small, marginTop: 4 }}
        >
          {`${pad2(selectedBucket.hour)}:00–${pad2((selectedBucket.hour + 1) % 24)}:00: ${selectedBucket.total} cravings (${selectedBucket.slips} ${selectedBucket.slips === 1 ? "slip" : "slips"})`}
        </Text>
      ) : null}
    </View>
  );
}
