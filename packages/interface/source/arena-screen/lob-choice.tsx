import { For } from 'solid-js';
import { PushButton } from '../push-button/push-button.tsx';
import type { Arena, LobStyle } from '../snowstorm-controls.ts';
import styles from './lob-choice.module.css';

const LOBS: readonly { readonly style: LobStyle; readonly title: string }[] = [
  { style: 'quick', title: 'Throw' },
  { style: 'shortLob', title: 'Short lob' },
  { style: 'longLob', title: 'Long lob' },
];

export const LobChoice = (props: { readonly arena: Arena }) => {
  const isChosen = (style: LobStyle): boolean => props.arena.chosenLob() === style;
  return (
    <div class={styles['choice']}>
      <For each={LOBS}>
        {({ style, title }) => (
          <PushButton
            isPressed={isChosen(style)}
            onPress={() => props.arena.chooseLob(isChosen(style) ? undefined : style)}
          >
            {title}
          </PushButton>
        )}
      </For>
    </div>
  );
};
