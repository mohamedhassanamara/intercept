export const STROOP_COLORS = [
  { id: 'red', word: 'RED', hex: '#F87171' },
  { id: 'blue', word: 'BLUE', hex: '#60A5FA' },
  { id: 'green', word: 'GREEN', hex: '#4ADE80' },
  { id: 'yellow', word: 'YELLOW', hex: '#FACC15' },
] as const;

export type StroopColorId = (typeof STROOP_COLORS)[number]['id'];

export type StroopRound = {
  word: StroopColorId; // what the text says
  ink: StroopColorId; // the color it is drawn in (the correct answer)
};

function indexOf(id: StroopColorId): number {
  return STROOP_COLORS.findIndex((c) => c.id === id);
}

function pick(random: () => number): StroopColorId {
  const i = Math.min(STROOP_COLORS.length - 1, Math.floor(random() * STROOP_COLORS.length));
  return STROOP_COLORS[i].id;
}

// congruentChance: probability that word and ink match (easy rounds).
export function makeRound(random: () => number = Math.random, congruentChance = 0.25): StroopRound {
  const word = pick(random);
  if (random() < congruentChance) return { word, ink: word };
  const ink = pick(random);
  if (ink !== word) return { word, ink };
  // Same color drawn twice: shift to the next color so the round stays incongruent.
  return { word, ink: STROOP_COLORS[(indexOf(word) + 1) % STROOP_COLORS.length].id };
}

export function isCorrect(round: StroopRound, answer: StroopColorId): boolean {
  return answer === round.ink;
}

export function colorHex(id: StroopColorId): string {
  return STROOP_COLORS[indexOf(id)].hex;
}

export function colorWord(id: StroopColorId): string {
  return STROOP_COLORS[indexOf(id)].word;
}
