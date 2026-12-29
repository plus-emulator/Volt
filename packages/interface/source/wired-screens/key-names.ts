import type { ScreenKeyboard } from '@volt/world';

interface NamedKey {
  readonly input: string;
  readonly title: string;
}

const ARROW_KEYS = { left: 37, up: 38, right: 39, down: 40 };
export const ARROW_PLACES: ReadonlyMap<number, string> = new Map([
  [ARROW_KEYS.left, '2 / 1'],
  [ARROW_KEYS.up, '1 / 2'],
  [ARROW_KEYS.right, '2 / 3'],
  [ARROW_KEYS.down, '2 / 2'],
]);
const ENTER_KEY = 13;
const SPACE_KEY = 32;

const LETTERS = 'ABCDEFGHIJKLMNOPQRSUVWXYZ'.split('');
const DIGITS = '0123456789'.split('');
const nameKey = (character: string): [number, NamedKey] => [
  character.charCodeAt(0),
  { input: `key_${character.toLowerCase()}`, title: character },
];

const DIGIT_KEYS = DIGITS.map((digit) => digit.charCodeAt(0));
const LETTER_KEYS = LETTERS.map((letter) => letter.charCodeAt(0));

export const KEY_GROUPS: readonly (readonly number[])[] = [
  DIGIT_KEYS,
  LETTER_KEYS,
  [...ARROW_PLACES.keys()],
  [SPACE_KEY, ENTER_KEY],
];

export const SCREEN_KEYS: ReadonlyMap<number, NamedKey> = new Map([
  ...DIGITS.map(nameKey),
  ...LETTERS.map(nameKey),
  [ENTER_KEY, { input: 'key_enter', title: 'Enter' }],
  [SPACE_KEY, { input: 'key_space', title: 'Space' }],
  [ARROW_KEYS.left, { input: 'key_left', title: '←' }],
  [ARROW_KEYS.up, { input: 'key_up', title: '↑' }],
  [ARROW_KEYS.right, { input: 'key_right', title: '→' }],
  [ARROW_KEYS.down, { input: 'key_down', title: '↓' }],
]);

const KEYS_BY_NAME: ReadonlyMap<string, number> = new Map([
  ['Enter', ENTER_KEY],
  [' ', SPACE_KEY],
  ['ArrowLeft', ARROW_KEYS.left],
  ['ArrowUp', ARROW_KEYS.up],
  ['ArrowRight', ARROW_KEYS.right],
  ['ArrowDown', ARROW_KEYS.down],
]);

const ARROWS_BY_PLACE: ReadonlyMap<string, number> = new Map([
  ['KeyA', ARROW_KEYS.left],
  ['KeyW', ARROW_KEYS.up],
  ['KeyD', ARROW_KEYS.right],
  ['KeyS', ARROW_KEYS.down],
]);

export const findScreenKey = (
  { hasLetterArrows, keys }: ScreenKeyboard,
  { code, key }: KeyboardEvent,
): number | undefined => {
  const arrow = hasLetterArrows ? ARROWS_BY_PLACE.get(code) : undefined;
  const pressed = arrow ?? KEYS_BY_NAME.get(key) ?? key.toUpperCase().charCodeAt(0);
  const isNamed = arrow !== undefined || KEYS_BY_NAME.has(key) || key.length === 1;
  return isNamed && keys.includes(pressed) ? pressed : undefined;
};
