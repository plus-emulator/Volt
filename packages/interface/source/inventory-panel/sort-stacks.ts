import type { FurnitureDescriber } from '../building-controls.ts';
import type { FurnitureStack } from '../stack-furniture.ts';
import type { FurnitureOption } from './name-furniture-options.ts';

export type StackOrder = 'default' | 'newest' | 'oldest' | 'mostOwned' | 'leastOwned' | 'nameUp' | 'nameDown';

const LONGEST_RENT = 2 ** 31;

export const ORDER_OPTIONS: readonly FurnitureOption<StackOrder>[] = [
  { value: 'default', key: 'inventory.sort.classic' },
  { value: 'newest', title: 'Newest' },
  { value: 'oldest', title: 'Oldest' },
  { value: 'mostOwned', title: 'Most owned' },
  { value: 'leastOwned', title: 'Least owned' },
  { value: 'nameUp', title: 'Name A–Z' },
  { value: 'nameDown', title: 'Name Z–A' },
];

const measureRent = ({ top: { rental } }: FurnitureStack): number =>
  rental ? (rental.endsAt ?? Number.MAX_SAFE_INTEGER - LONGEST_RENT + rental.seconds) : 0;

export const sortStacks = (
  stacks: readonly FurnitureStack[],
  order: StackOrder,
  describe: FurnitureDescriber,
): readonly FurnitureStack[] => {
  if (order === 'default') return stacks.toSorted((one, other) => measureRent(one) - measureRent(other));
  if (order === 'oldest') return stacks;
  if (order === 'newest') return stacks.toReversed();
  const named = stacks
    .map((stack) => ({ stack, title: describe(stack.top).title }))
    .toSorted((one, other) => one.title.localeCompare(other.title))
    .map(({ stack }) => stack);
  if (order === 'nameUp') return named;
  if (order === 'nameDown') return named.toReversed();
  const direction = order === 'mostOwned' ? -1 : 1;
  return named.toSorted((one, other) => direction * (one.furniture.length - other.furniture.length));
};
