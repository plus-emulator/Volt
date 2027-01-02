import type { KeyboardLayout, ScreenKeyboard } from '@volt/world';
import { For, Show } from 'solid-js';
import { KeyFace } from './key-face.tsx';
import {
  ARROW_CROSS,
  DIGIT_KEYS,
  ENTER_KEY,
  findMeantKey,
  findPrintedKey,
  LETTER_CROSS,
  LETTER_ROWS,
  SPACE_KEY,
} from './key-names.ts';
import styles from './screen-keys.module.css';

interface ScreenKeysProps {
  readonly keyboard: ScreenKeyboard;
  readonly layout: KeyboardLayout;
  readonly heldKeys: readonly number[];
  readonly onPress: (key: number) => void;
  readonly onRelease: (key: number) => void;
}

type KeyGroupProps = ScreenKeysProps & { readonly codes: readonly number[]; readonly look: 'row' | 'cross' | 'wide' };

const PRESS_KEYS: ReadonlySet<string> = new Set(['Enter', ' ']);

const KeyGroup = (props: KeyGroupProps) => {
  const findKey = (code: number): number => findMeantKey(code, props.keyboard.hasLetterArrows);
  return (
    <div class={styles[props.look]}>
      <For each={props.codes}>
        {(code) => (
          <button
            class={styles['key']}
            type="button"
            data-key={code}
            data-held={props.heldKeys.includes(findKey(code)) ? '' : undefined}
            disabled={!props.keyboard.keys.includes(findKey(code))}
            onPointerDown={(event) => {
              event.preventDefault();
              props.onPress(findKey(code));
            }}
            onPointerUp={() => props.onRelease(findKey(code))}
            onPointerLeave={() => props.onRelease(findKey(code))}
            onPointerCancel={() => props.onRelease(findKey(code))}
            onKeyDown={(event) => {
              if (!PRESS_KEYS.has(event.key)) return;
              event.preventDefault();
              event.stopPropagation();
              props.onPress(findKey(code));
            }}
            onKeyUp={() => props.onRelease(findKey(code))}
            onBlur={() => props.onRelease(findKey(code))}
          >
            <KeyFace code={props.keyboard.hasLetterArrows ? findPrintedKey(code, props.layout) : code} />
          </button>
        )}
      </For>
    </div>
  );
};

export const ScreenKeys = (props: ScreenKeysProps) => {
  const hasArrows = () => ARROW_CROSS.some((key) => props.keyboard.keys.includes(key));
  const listShown = (codes: readonly number[]): readonly number[] =>
    codes.filter(
      (code) => props.keyboard.keys.includes(code) && !(props.keyboard.hasLetterArrows && LETTER_CROSS.includes(code)),
    );
  const rows = () => [listShown(DIGIT_KEYS), listShown(LETTER_ROWS.flat())].filter((codes) => codes.length > 0);
  const lastRow = () => listShown([SPACE_KEY, ENTER_KEY]);
  return (
    <div class={styles['keys']}>
      <For each={rows()} keyed={false}>
        {(codes) => <KeyGroup {...props} codes={codes()} look="row" />}
      </For>
      <Show when={hasArrows()}>
        <div class={styles['crosses']}>
          <Show when={props.keyboard.hasLetterArrows}>
            <KeyGroup {...props} codes={LETTER_CROSS} look="cross" />
          </Show>
          <KeyGroup {...props} codes={ARROW_CROSS} look="cross" />
        </div>
      </Show>
      <Show when={lastRow().length > 0}>
        <KeyGroup {...props} codes={lastRow()} look="wide" />
      </Show>
    </div>
  );
};
