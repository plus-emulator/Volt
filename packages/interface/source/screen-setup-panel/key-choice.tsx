import type { ScreenKeyboard } from '@volt/world';
import { For } from 'solid-js';
import { loadPanelArt } from '../panel-art.ts';
import { useWindowTexts } from '../window-texts.tsx';
import { KeyFace } from '../wired-screens/key-face.tsx';
import {
  ARROW_CROSS,
  CHAT_KEY,
  DIGIT_KEYS,
  ENTER_KEY,
  findMeantKey,
  LETTER_ROWS,
  SPACE_KEY,
} from '../wired-screens/key-names.ts';
import styles from './keyboard-editor.module.css';

interface KeyChoiceProps {
  readonly keyboard: ScreenKeyboard;
  readonly onChange: (keys: readonly number[]) => void;
}

interface PlacedKey {
  readonly code: number;
  readonly area: string;
}

const KEY_COLUMNS = 4;
const ENTER_COLUMNS = 2 * KEY_COLUMNS;
const SPACE_COLUMNS = 5 * KEY_COLUMNS;
const [TOP_ROW = [], MIDDLE_ROW = [], BOTTOM_ROW = []] = LETTER_ROWS;
const ROWS = [
  { keys: DIGIT_KEYS, start: 1 },
  { keys: TOP_ROW, start: 3 },
  { keys: MIDDLE_ROW, start: 4 },
  { keys: BOTTOM_ROW, start: 6 },
];
const [UP = 0, LEFT = 0, DOWN = 0, RIGHT = 0] = ARROW_CROSS;

const placeKey = (code: number, place: readonly [row: number, column: number, columns?: number]): PlacedKey => {
  const [row, column, columns = KEY_COLUMNS] = place;
  return { code, area: `${row} / ${column} / auto / span ${columns}` };
};

const PLACED_KEYS: readonly PlacedKey[] = [
  ...ROWS.flatMap(({ keys, start }, row) =>
    keys.map((code, position) => placeKey(code, [row + 1, start + position * KEY_COLUMNS])),
  ),
  placeKey(ENTER_KEY, [3, 40, ENTER_COLUMNS]),
  placeKey(UP, [4, 39]),
  placeKey(SPACE_KEY, [5, 11, SPACE_COLUMNS]),
  placeKey(LEFT, [5, 35]),
  placeKey(DOWN, [5, 39]),
  placeKey(RIGHT, [5, 43]),
];

export const KeyChoice = (props: KeyChoiceProps) => {
  loadPanelArt('wired-screens');
  const readText = useWindowTexts();
  const findKey = (code: number): number => findMeantKey(code, props.keyboard.hasLetterArrows);
  const toggle = (key: number): void => {
    const { keys } = props.keyboard;
    props.onChange(keys.includes(key) ? keys.filter((other) => other !== key) : [...keys, key]);
  };
  return (
    <div class={styles['keys']}>
      <For each={PLACED_KEYS}>
        {({ area, code }) => (
          <button
            class={styles['key']}
            type="button"
            style={{ '--key-area': area }}
            title={code === CHAT_KEY ? readText('wired.ui.keyboard.chat_shortcut') : undefined}
            disabled={code === CHAT_KEY || findKey(code) !== code}
            aria-pressed={props.keyboard.keys.includes(findKey(code)) ? 'true' : 'false'}
            onClick={() => toggle(code)}
          >
            <KeyFace code={code} />
          </button>
        )}
      </For>
    </div>
  );
};
