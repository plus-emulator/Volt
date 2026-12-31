import { Show } from 'solid-js';
import { QuizMark } from './quiz-mark.tsx';
import styles from './quiz-panel.module.css';

interface QuizRuleProps {
  readonly text: string | undefined;
  readonly markUrl: string | undefined;
}

export const QuizRule = (props: QuizRuleProps) => (
  <div class={styles['rule']}>
    <Show when={props.text}>
      {(text) => (
        <>
          <span class={styles['mark']}>
            <QuizMark url={props.markUrl} dove="help-dove" />
          </span>
          <b>{text()}</b>
        </>
      )}
    </Show>
  </div>
);
