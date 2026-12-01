import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { correctSide, makeNumberRound, type NumberRound, type Side } from '@/domain/numberStroop';
import * as haptics from '@/services/haptics';
import { colors, font, radius, spacing } from '@/theme/theme';

export function NumberStroopGame({ onAnswer }: { onAnswer: (correct: boolean) => void }) {
  const [round, setRound] = useState<NumberRound>(() => makeNumberRound());
  const [feedback, setFeedback] = useState('Tap the larger NUMBER, not the larger print.');

  function answer(side: Side) {
    const correct = side === correctSide(round);
    haptics.tap();
    setFeedback(correct ? 'Yes. Next one.' : `${Math.max(round.left, round.right)} was larger. Next one.`);
    onAnswer(correct);
    setRound(makeNumberRound());
  }

  function digit(side: Side) {
    const value = side === 'left' ? round.left : round.right;
    const big = round.bigSide === side;
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${value}, printed ${big ? 'large' : 'small'}`}
        onPress={() => answer(side)}
        style={({ pressed }) => [styles.cell, pressed && styles.pressed]}
      >
        <Text style={[styles.digit, { fontSize: big ? 96 : 40 }]} maxFontSizeMultiplier={1}>
          {value}
        </Text>
      </Pressable>
    );
  }

  return (
    <View style={styles.wrap}>
      <Text style={styles.instruction}>Which value is larger?</Text>
      <View style={styles.row}>
        {digit('left')}
        {digit('right')}
      </View>
      <Text style={styles.feedback} accessibilityLiveRegion="polite">
        {feedback}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignSelf: 'stretch', alignItems: 'center', gap: spacing.lg },
  instruction: { color: colors.textMuted, fontSize: font.body },
  row: { flexDirection: 'row', gap: spacing.md, alignSelf: 'stretch' },
  cell: {
    flex: 1,
    height: 160,
    borderRadius: radius.lg,
    backgroundColor: colors.surfaceAlt,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: { opacity: 0.6 },
  digit: { color: colors.text, fontWeight: '900' },
  feedback: { color: colors.textMuted, fontSize: font.small, minHeight: 18 },
});
