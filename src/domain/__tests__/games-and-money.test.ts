import { correctSide, makeNumberRound } from '../numberStroop';
import { isCorrect, makeRound } from '../stroop';
import { allocateSavings } from '../wishlist';
import { sequence } from './helpers';

describe('color Stroop', () => {
  it('makes a congruent round when the second draw is under the chance', () => {
    const round = makeRound(sequence([0.0, 0.1]), 0.25); // word red, then 0.1 < 0.25
    expect(round).toEqual({ word: 'red', ink: 'red' });
  });

  it('never repeats the word color in an incongruent round', () => {
    const round = makeRound(sequence([0.0, 0.9, 0.0]), 0.25); // red, not congruent, red again → shifted
    expect(round.word).toBe('red');
    expect(round.ink).not.toBe('red');
    expect(isCorrect(round, round.ink)).toBe(true);
    expect(isCorrect(round, round.word)).toBe(false);
  });
});

describe('number Stroop', () => {
  it('prints the smaller value larger in incongruent rounds', () => {
    const round = makeNumberRound(sequence([0.0, 0.9, 0.9]), 0.25); // 1 vs 9, not congruent
    expect(round).toMatchObject({ left: 1, right: 9, bigSide: 'left' });
    expect(correctSide(round)).toBe('right');
  });
});

describe('allocateSavings', () => {
  const items = [
    { id: 1, title: 'Shoes', price: 90, createdAt: 0 },
    { id: 2, title: 'Coffee', price: 3, createdAt: 0 },
  ];

  it('fills the cheapest item first', () => {
    const result = allocateSavings(10, items);
    expect(result.map((r) => r.item.title)).toEqual(['Coffee', 'Shoes']);
    expect(result[0]).toMatchObject({ allocated: 3, affordable: true });
    expect(result[1].allocated).toBeCloseTo(7);
    expect(result[1].remaining).toBeCloseTo(83);
  });

  it('handles zero or negative savings', () => {
    expect(allocateSavings(-5, items).every((r) => r.allocated === 0)).toBe(true);
  });
});
