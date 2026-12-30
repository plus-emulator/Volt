import type { ScreenChoice } from '@volt/world';
import { For } from 'solid-js';
import { PushButton } from '../push-button/push-button.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import { TITLE_KEYS } from './usual-texts.ts';
import styles from './wired-screens.module.css';

interface ChoicesScreenProps {
  readonly title: string;
  readonly choices: readonly ScreenChoice[];
  readonly onAnswer: (input: string) => void;
}

export const ChoicesScreen = (props: ChoicesScreenProps) => {
  const readText = useWindowTexts();
  return (
    <section class={styles['choices']} aria-label={readText('wired.ui.room_source')}>
      <header>{readText('wired.ui.room_source')}</header>
      <strong>{props.title || readText(TITLE_KEYS.choices)}</strong>
      <div class={styles['options']}>
        <For each={props.choices}>
          {({ name, text }, position) => (
            <PushButton onPress={() => props.onAnswer(name || String(position() + 1))}>{text}</PushButton>
          )}
        </For>
      </div>
    </section>
  );
};
