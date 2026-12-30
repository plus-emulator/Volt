import { createEffect, createMemo, createSignal, For, Show } from 'solid-js';
import { createConfirmation } from '../create-confirmation.ts';
import { PushButton } from '../push-button/push-button.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './confirmed-choice.module.css';

export interface Choice {
  readonly id: number;
  readonly title: string;
}

interface ConfirmedChoiceProps {
  readonly choices: readonly Choice[];
  readonly prompt: string;
  readonly emptyNotice: string;
  readonly question: (choice: Choice) => string;
  readonly onConfirm: (id: number) => void;
}

const SILENCE_NOTICE = 'The hotel did not accept that.';

export const ConfirmedChoice = (props: ConfirmedChoiceProps) => {
  const readText = useWindowTexts();
  const confirmation = createConfirmation(SILENCE_NOTICE);
  const [chosenId, setChosenId] = createSignal<number>();
  const chosen = createMemo(() => props.choices.find(({ id }) => id === chosenId()));
  const isWaiting = () => confirmation.stage() === 'waiting';
  const introduction = () => confirmation.notice() || (props.choices.length > 0 ? props.prompt : props.emptyNotice);
  const choose = (id: number): void => {
    setChosenId(id);
    confirmation.ask();
  };
  createEffect(chosen, (choice) => {
    if (!choice) confirmation.settle('');
  });
  return (
    <Show
      when={confirmation.stage() !== 'choosing' && chosen()}
      fallback={
        <>
          <p class={styles['question']}>{introduction()}</p>
          <div class={styles['choices']}>
            <For each={props.choices} keyed={({ id }) => id}>
              {(choice) => <PushButton onPress={() => choose(choice().id)}>{choice().title}</PushButton>}
            </For>
          </div>
        </>
      }
    >
      {(choice) => (
        <>
          <p class={styles['question']}>{props.question(choice())}</p>
          <div class={styles['choices']}>
            <PushButton isDisabled={isWaiting()} onPress={confirmation.cancel}>
              {readText('generic.cancel')}
            </PushButton>
            <PushButton isDisabled={isWaiting()} onPress={() => confirmation.send(() => props.onConfirm(choice().id))}>
              {readText('generic.confirm')}
            </PushButton>
          </div>
        </>
      )}
    </Show>
  );
};
