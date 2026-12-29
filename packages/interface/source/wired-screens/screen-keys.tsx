import { For } from 'solid-js';
import { ARROW_PLACES, KEY_GROUPS, SCREEN_KEYS } from './key-names.ts';
import styles from './screen-keys.module.css';

interface ScreenKeysProps {
  readonly keys: readonly number[];
  readonly pressedKeys: readonly number[];
  readonly onPress: (key: number) => void;
}

export const ScreenKeys = (props: ScreenKeysProps) => {
  const groups = () =>
    KEY_GROUPS.map((keys) => keys.filter((key) => props.keys.includes(key))).filter(({ length }) => length > 0);
  return (
    <For each={groups()} keyed={false}>
      {(keys) => (
        <div class={[styles['keys'], keys().some((key) => ARROW_PLACES.has(key)) && styles['cross']]}>
          <For each={keys()}>
            {(key) => (
              <button
                class={styles['key']}
                type="button"
                aria-pressed={props.pressedKeys.includes(key) ? 'true' : 'false'}
                style={{ 'grid-area': ARROW_PLACES.get(key) }}
                onPointerDown={(event) => {
                  event.preventDefault();
                  props.onPress(key);
                }}
                onKeyDown={(event) => {
                  if (event.key !== 'Enter' && event.key !== ' ') return;
                  event.preventDefault();
                  event.stopPropagation();
                  if (!event.repeat) props.onPress(key);
                }}
              >
                {SCREEN_KEYS.get(key)?.title}
              </button>
            )}
          </For>
        </div>
      )}
    </For>
  );
};
