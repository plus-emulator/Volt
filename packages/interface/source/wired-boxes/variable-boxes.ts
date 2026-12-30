import { check, choice, note, type Options } from '../wired-fields/plain-fields.tsx';
import { STACK_HOLDER } from '../wired-fields/source-fields.tsx';
import { text } from '../wired-fields/text-fields.tsx';
import { sharedVariable, variable } from '../wired-fields/variable-fields.tsx';
import { describe, type WiredDescriptions } from './wired-description.ts';

const WHILE_AWAKE = { value: 1, title: 'While the room is awake' };
const ALWAYS = { value: 10, title: 'Always' };
const SHARED = { value: 11, title: 'Always, for all your rooms' };
const HOLDERS: Options<number> = [
  { value: 0, title: 'Furniture' },
  { value: 1, title: 'Avatars' },
  { value: -10, title: 'The room' },
  { value: STACK_HOLDER, title: 'One run of a stack' },
];

const name = text('Name of the variable', { longest: 40 });
const code = (title: string, longest: number) => text(title, { longest, part: 1 });

export const VARIABLE_BOXES: WiredDescriptions = {
  0: describe('Variable of furniture', name, choice(1, 'Kept', [WHILE_AWAKE, ALWAYS]), check(0, 'It has a value')),
  1: describe(
    'Variable of avatars',
    name,
    choice(0, 'Kept', [{ value: 0, title: 'While the avatar is in the room' }, ALWAYS, SHARED]),
    check(1, 'It has a value'),
  ),
  2: describe('Variable of the room', name, choice(0, 'Kept', [WHILE_AWAKE, ALWAYS, SHARED])),
  3: describe('Variable of one run', name, check(0, 'It has a value')),
  4: describe(
    'Variable from another room',
    name,
    sharedVariable(0, 'Shared variable'),
    check(0, 'It can only be read here'),
  ),
  5: describe('Progress of a quest', name, code('Quest', 559)),
  6: describe('Progress of a quest chain', name, code('Quest chain', 559)),
  7: describe('Other name for a variable', name, variable('Variable', { slot: 0 })),
  8: describe('Progress of a daily task', name, text('Task', { longest: 100, part: 1, readHint: () => '1234..' })),
  9: describe(
    'Pointer to a variable',
    name,
    choice(0, 'Points to a variable of', HOLDERS),
    variable('Variable that holds the pointer', { slot: 0, holder: STACK_HOLDER }),
    note('The pointer stands for the variable whose number the other variable holds.'),
  ),
};
