import { choice, type FormOptions, when } from '../wired-fields/plain-fields.tsx';
import { furniture } from '../wired-fields/source-fields.tsx';
import type { WiredField } from '../wired-panel/wired-form.ts';

const EFFECT_TITLES: ReadonlyMap<number, string> = new Map([
  [0, 'No effect'],
  [1, 'Spotlight'],
  [2, 'Hover board'],
  [3, 'Flying saucer'],
  [4, 'Twinkle'],
  [5, 'Torch'],
  [6, 'Jet pack'],
  [7, 'Butterflies'],
  [8, 'Fireflies'],
  [9, 'Love birds'],
  [10, 'Flies'],
  [11, 'X-ray'],
  [12, 'Frozen'],
  [13, 'Ghost'],
  [14, 'Pink hover board'],
  [15, 'Yellow hover board'],
  [16, 'Microphone'],
  [17, 'Pink flying saucer'],
  [18, 'Yellow flying saucer'],
  [53, 'Easter chick'],
  [64, 'Candle'],
  [65, 'Phone'],
  [89, 'Stabbed in the back'],
  [92, 'White ghost'],
  [162, 'Pirate sword'],
  [186, 'Magic wand'],
]);

const listEffects: FormOptions<number> = ({ box }) =>
  box.suggestions.effectIds.map((id) => ({ value: id, title: EFFECT_TITLES.get(id) ?? `Effect ${id}` }));

const listGroups: FormOptions<number> = ({ box }) =>
  box.suggestions.groups.map(({ id, name }) => ({ value: id, title: name }));

export const effectFields: readonly WiredField[] = [
  choice(1, 'Take the effect from', [
    { value: 0, title: 'This list' },
    { value: 1, title: 'Effect furniture' },
  ]),
  when(1, [0], [choice(0, 'Effect', listEffects)]),
  when(1, [1], [furniture(0, 'Which effect furniture')]),
];

export const groupNumber = choice(0, 'Group you own', listGroups);
