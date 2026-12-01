import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import {
  colorHex,
  colorWord,
  isCorrect,
  makeRound,
  STROOP_COLORS,
  type StroopColorId,
  type StroopRound,
} from '@/domain/stroop';
import * as haptics from '@/services/haptics';
import { colors, font, radius, spacing } from '@/theme/theme';

type StroopGameProps = {
  onAnswer: (correct: boolean) => void;
};

export function StroopGame({ onAnswer }: StroopGameProps) {
  const [round, setRound] = useState<StroopRound>(() => makeRound());
  const [feedback, setFeedback] = useState<string>('Tap the INK color, not the word.');
  const [streak, setStreak] = useState(0);

  function answer(id: StroopColorId) {
    const correct = isCorrect(round, id);
    const nextStreak = correct ? streak + 1 : 0;
    haptics.tap();
    setStreak(nextStreak);
    setFeedback(correct ? 'Yes. Next one.' : `The ink was ${colorWord(round.ink)}. Next one.`);
    onAnswer(correct);
    setRound(makeRound(Math.random, nextStreak >= 5 ? 0 : 0.25));
  }


  return (
    <View style={styles.wrap}>
      <Text style={styles.instruction}>What color is the ink?</Text>
      <Text
        style={[styles.word, { color: colorHex(round.ink) }]}
        accessibilityLabel={`The word ${colorWord(round.word)}, written in ${colorWord(round.ink)}`}
      >
        {colorWord(round.word)}
      </Text>
       {streak > 0 ? <Text style={styles.feedback}>Streak: {streak}</Text> : null}
      <View style={styles.grid}>
        {STROOP_COLORS.map((c) => (
          <Pressable
            key={c.id}
            accessibilityRole="button"
            accessibilityLabel={c.word}
            onPress={() => answer(c.id)}
            style={({ pressed }) => [styles.button, pressed && styles.pressed]}
          >
            <Text style={styles.buttonText}>{c.word}</Text>
          </Pressable>
        ))}
      </View>
      <Text style={styles.feedback} accessibilityLiveRegion="polite">
        {feedback}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignSelf: 'stretch',
    alignItems: 'center',
    gap: spacing.lg,
  },
  instruction: {
    color: colors.textMuted,
    fontSize: font.body,
  },
  word: {
    fontSize: 64,
    fontWeight: '900',
    letterSpacing: 2,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
    justifyContent: 'center',
  },
  button: {
    width: '45%',
    paddingVertical: spacing.lg,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceAlt,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
  },
  pressed: {
    opacity: 0.6,
  },
  buttonText: {
    color: colors.text,
    fontSize: 18,
    fontWeight: '800',
    letterSpacing: 1,
  },
  feedback: {
    color: colors.textMuted,
    fontSize: font.small,
    minHeight: 18,
  },
});
