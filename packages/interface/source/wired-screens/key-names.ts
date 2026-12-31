import type { ScreenKeyboard } from '@volt/world';

interface NamedKey {
  readonly input: string;
  readonly title: string;
  readonly art?: string;
}

const ARROW_KEYS = { left: 37, up: 38, right: 39, down: 40 };
export const ENTER_KEY = 13;
export const SPACE_KEY = 32;
export const CHAT_KEY = 84;

const listCodes = (characters: string): readonly number[] =>
  Array.from(characters, (character) => character.charCodeAt(0));

export const DIGIT_KEYS = listCodes('1234567890');
export const LETTER_ROWS = ['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM'].map(listCodes);
export const ARROW_CROSS = [ARROW_KEYS.up, ARROW_KEYS.left, ARROW_KEYS.down, ARROW_KEYS.right];
export const LETTER_CROSS = listCodes('WASD');

const nameKey = (code: number): [number, NamedKey] => {
  const title = String.fromCharCode(code);
  return [code, { input: `key_${title.toLowerCase()}`, title }];
};

export const SCREEN_KEYS: ReadonlyMap<number, NamedKey> = new Map([
  ...DIGIT_KEYS.map(nameKey),
  ...LETTER_ROWS.flat()
    .filter((code) => code !== CHAT_KEY)
    .map(nameKey),
  [ENTER_KEY, { input: 'key_enter', title: 'Enter' }],
  [SPACE_KEY, { input: 'key_space', title: 'Space' }],
  [ARROW_KEYS.left, { input: 'key_left', title: '←', art: 'arrow-left' }],
  [ARROW_KEYS.up, { input: 'key_up', title: '↑', art: 'arrow-up' }],
  [ARROW_KEYS.right, { input: 'key_right', title: '→', art: 'arrow-right' }],
  [ARROW_KEYS.down, { input: 'key_down', title: '↓', art: 'arrow-down' }],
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

export const findMeantKey = (code: number, hasLetterArrows: boolean): number =>
  (hasLetterArrows ? ARROW_CROSS[LETTER_CROSS.indexOf(code)] : undefined) ?? code;

export const findScreenKey = (
  { hasLetterArrows, keys }: ScreenKeyboard,
  { code, key }: KeyboardEvent,
): number | undefined => {
  const arrow = hasLetterArrows ? ARROWS_BY_PLACE.get(code) : undefined;
  const pressed = arrow ?? KEYS_BY_NAME.get(key) ?? key.toUpperCase().charCodeAt(0);
  const isNamed = arrow !== undefined || KEYS_BY_NAME.has(key) || key.length === 1;
  return isNamed && keys.includes(pressed) ? pressed : undefined;
};
