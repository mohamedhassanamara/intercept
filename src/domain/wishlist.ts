import type { WishItem } from './types';

export type WishProgress = {
  item: WishItem;
  allocated: number;
  fraction: number; // 0..1
  remaining: number;
  affordable: boolean;
};

// Savings jar: the cheapest item is filled first, then the next one.
export function allocateSavings(saved: number, items: readonly WishItem[]): WishProgress[] {
  let left = Math.max(0, saved);
  return [...items]
    .sort((a, b) => a.price - b.price)
    .map((item) => {
      const allocated = Math.min(left, item.price);
      left -= allocated;
      const fraction = item.price > 0 ? allocated / item.price : 1;
      return {
        item,
        allocated,
        fraction,
        remaining: Math.max(0, item.price - allocated),
        affordable: fraction >= 1,
      };
    });
}
