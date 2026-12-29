import { check, listOptions, number, type Options } from '../wired-fields/plain-fields.tsx';
import type { WiredField } from '../wired-panel/wired-form.ts';

export const LONGEST_NAME = 32;
export const LARGEST_INTEGER = 2_147_483_647;

export const AVATAR_KINDS: Options<number> = [
  { value: 1, title: 'Player' },
  { value: 2, title: 'Pet' },
  { value: 4, title: 'Bot' },
];

export const TEAMS = listOptions(['Red', 'Green', 'Blue', 'Yellow'], 1);

export const DIRECTIONS = [
  '↗ Up right',
  '→ Right',
  '↘ Down right',
  '↓ Down',
  '↙ Down left',
  '← Left',
  '↖ Up left',
  '↑ Up',
].map((title, value) => ({ value, title, icon: `move-${value}` }));

export const COMPARISONS = listOptions(['Lower than', 'Equal to', 'Higher than']);

export const ALL_COMPARISONS = listOptions([
  'Lower than',
  'Equal to',
  'Higher than',
  'At most',
  'Not equal to',
  'At least',
]);

export const CHANGES = listOptions(['Increase', 'Decrease', 'Set']);

export const BUBBLE_WIDTHS: Options<number> = [
  { value: -1, title: "The reader's preference" },
  { value: 0, title: 'Wide' },
  { value: 1, title: 'Normal' },
  { value: 2, title: 'Thin' },
];

export const clockTime = (at: number): readonly WiredField[] => [
  number(at + 1, 'Minutes', { least: 0, most: 99 }),
  number(at, 'Seconds', { least: 0, most: 59 }),
  check(at + 2, 'And a half second'),
];

export const CARRIED_ITEMS: Options<number> = [
  { value: 2, title: 'Juice' },
  { value: 5, title: 'Milk' },
  { value: 7, title: 'Water' },
  { value: 8, title: 'Coffee' },
  { value: 9, title: 'Decaf' },
  { value: 10, title: 'Latte' },
  { value: 27, title: 'Arab tea' },
  { value: 1126, title: 'Gun' },
  { value: 1127, title: 'Antidote' },
  { value: 1128, title: 'Bow' },
];
