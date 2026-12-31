import { Match, Show, Switch } from 'solid-js';
import { LookButton } from '../look-button/look-button.tsx';
import { TurnButton } from '../turn-button/turn-button.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import type { QuizAttempt } from './create-quiz-attempt.ts';
import type { QuizLook } from './quiz-looks.ts';
import styles from './quiz-panel.module.css';

interface QuizButtonsProps {
  readonly attempt: QuizAttempt;
  readonly look: QuizLook;
  readonly onExit: () => void;
}

export const QuizButtons = (props: QuizButtonsProps) => {
  const readText = useWindowTexts();
  return (
    <div class={styles['buttons']}>
      <Switch
        fallback={
          <>
            <Show when={props.attempt.stage() === 'failed'}>
              <LookButton look="etched" onPress={props.attempt.review}>
                {readText(props.look.keys.review)}
              </LookButton>
            </Show>
            <LookButton look="etched" onPress={props.onExit}>
              {readText(props.look.keys.exit)}
            </LookButton>
          </>
        }
      >
        <Match when={props.attempt.stage() === 'question'}>
          <TurnButton isBack isDisabled={props.attempt.position() === 0} onPress={props.attempt.goBack}>
            {readText('habbo.way.previous.button')}
          </TurnButton>
          <TurnButton isDisabled={!props.attempt.canGoOn()} onPress={props.attempt.goOn}>
            {readText('habbo.way.next.button')}
          </TurnButton>
        </Match>
      </Switch>
    </div>
  );
};
