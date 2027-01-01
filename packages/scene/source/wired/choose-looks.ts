import type { HolderReference } from '@volt/world';
import type { Highlight } from '../highlights.ts';
import type { HighlightLook } from '../sprite.ts';

type LooksByHolder = Readonly<Record<HolderReference['kind'], ReadonlyMap<number, ReadonlySet<HighlightLook>>>>;

export const chooseLooks = (highlights: Iterable<Highlight>): LooksByHolder => {
  const chosen = {
    floor: new Map<number, Set<HighlightLook>>(),
    wall: new Map<number, Set<HighlightLook>>(),
    avatar: new Map<number, Set<HighlightLook>>(),
  };
  for (const { holders, look } of highlights) {
    for (const { id, kind } of holders) {
      const looks = chosen[kind].get(id) ?? new Set();
      chosen[kind].set(id, looks.add(look));
    }
  }
  return chosen;
};
