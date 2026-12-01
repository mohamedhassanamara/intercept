export type Side = 'left' | 'right';

export type NumberRound = {
  left: number; // 1-9
  right: number; // 1-9, never equal to left
  bigSide: Side; // which digit is PRINTED larger
};

// Most rounds print the smaller value in the bigger font, creating interference.
export function makeNumberRound(random: () => number = Math.random, congruentChance = 0.25): NumberRound {
  const left = 1 + Math.min(8, Math.floor(random() * 9));
  let right = 1 + Math.min(8, Math.floor(random() * 9));
  if (right === left) right = left === 9 ? 1 : left + 1;
  const largerValueSide: Side = left > right ? 'left' : 'right';
  const smallerValueSide: Side = largerValueSide === 'left' ? 'right' : 'left';
  return { left, right, bigSide: random() < congruentChance ? largerValueSide : smallerValueSide };
}

// The correct answer is the larger VALUE, whatever its printed size.
export function correctSide(round: NumberRound): Side {
  return round.left > round.right ? 'left' : 'right';
}
