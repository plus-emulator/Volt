import type { NewThingKind } from '@volt/world';

export const NEW_THING_CATEGORIES: Readonly<Record<NewThingKind, readonly number[]>> = {
  furniture: [1],
  rental: [2],
  pet: [3],
  badge: [4],
  bot: [5],
  habbicon: [8],
  achievement: [],
};
