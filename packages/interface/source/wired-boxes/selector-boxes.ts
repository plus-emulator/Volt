import { FURNITURE_HOLDER, PLAYER_HOLDER } from '@volt/world';
import { area } from '../wired-fields/area-field.tsx';
import { avatarAction } from '../wired-fields/avatar-action-field.tsx';
import { bits, check, choice, listOptions, number } from '../wired-fields/plain-fields.tsx';
import { furniture, holder } from '../wired-fields/source-fields.tsx';
import { names, text } from '../wired-fields/text-fields.tsx';
import { nearbyTiles } from '../wired-fields/tile-field.tsx';
import { variable } from '../wired-fields/variable-fields.tsx';
import { matchVariable } from './selector-fields.ts';
import { ALL_COMPARISONS, CARRIED_ITEMS, TEAMS } from './shared-choices.ts';
import { describe, type WiredDescriptions } from './wired-description.ts';

const neighbourhood = [
  holder('Around', { at: 0, furniture: 0, player: 0, holders: [FURNITURE_HOLDER, PLAYER_HOLDER] }),
  nearbyTiles(3),
  number(1, 'Shift towards ↘', { least: -64, most: 64 }),
  number(2, 'Shift towards ↙', { least: -64, most: 64 }),
];

export const SELECTOR_BOXES: WiredDescriptions = {
  0: describe('Furniture of a kind', furniture(0, 'Like which furniture'), check(0, 'Its state must be the same too')),
  1: { ...describe('Furniture you choose'), hasPicks: () => true },
  2: describe('Avatars of a kind', bits(0, 'Kind', listOptions(['Players', 'Pets', 'Bots']))),
  3: describe('Avatars in a team', choice(0, 'Team', [{ value: 0, title: 'Any team' }, ...TEAMS])),
  4: describe(
    'Furniture on furniture',
    choice(0, 'Select', listOptions(['What stands on it', 'What it stands on', 'What is as high', 'Everything there'])),
    furniture(),
  ),
  5: describe('Furniture from the signal'),
  6: describe('Furniture nearby', ...neighbourhood),
  7: describe('Furniture in an area', area),
  8: describe('Avatars on furniture', furniture()),
  9: describe('Avatars that do something', avatarAction),
  10: describe('Avatars from the signal'),
  11: describe('Avatars by name', names('Names, one on each line', 1000)),
  12: describe('Avatars nearby', ...neighbourhood),
  13: describe('Avatars in an area', area),
  14: describe('Avatars that carry an item', choice(0, 'Item', CARRIED_ITEMS)),
  15: describe('Avatars in a group', text('Number of the group, empty for the group of this room', { longest: 10 })),
  16: describe(
    'Furniture at a height',
    choice(1, 'The height is', ALL_COMPARISONS),
    number(0, 'Height', { least: 0, most: 8000, scale: 0.01 }),
  ),
  17: describe(
    'Furniture with a variable',
    variable('Variable', { slot: 0, holder: FURNITURE_HOLDER }),
    ...matchVariable(FURNITURE_HOLDER),
  ),
  18: describe(
    'Avatars with a variable',
    variable('Variable', { slot: 0, holder: PLAYER_HOLDER }),
    ...matchVariable(PLAYER_HOLDER),
  ),
  19: describe(
    'What other stacks select',
    furniture(0, 'Which stacks'),
    choice(0, 'Keep', listOptions(['What any stack selects', 'What every stack selects'])),
    number(1, 'Number of random stacks, 0 for all', { least: 0, most: 20 }),
  ),
};
