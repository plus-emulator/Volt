import type { FurnitureDescriber } from '../building-controls.ts';
import type { FurnitureStack } from '../stack-furniture.ts';

export const searchStacks = (
  stacks: readonly FurnitureStack[],
  searchText: string,
  describe: FurnitureDescriber,
): readonly FurnitureStack[] => {
  const wantedText = searchText.trim().toLowerCase();
  if (wantedText === '') return stacks;
  return stacks.filter(({ top }) => describe(top).title.toLowerCase().includes(wantedText));
};
