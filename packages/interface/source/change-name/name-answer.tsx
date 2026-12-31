import type { NameVerdict } from '@volt/world';
import { For } from 'solid-js';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './change-name.module.css';
import type { NameQuestion } from './create-name-question.ts';

interface NameAnswerProps {
  readonly question: NameQuestion;
  readonly onTakeSuggestion: (name: string) => void;
}

const VERDICT_TEXTS = {
  free: 'help.tutorial.name.available',
  short: 'help.tutorial.name.short',
  long: 'help.tutorial.name.long',
  invalid: 'help.tutorial.name.invalid',
  taken: 'help.tutorial.name.taken',
} as const satisfies Record<NameVerdict, unknown>;

export const NameAnswer = (props: NameAnswerProps) => {
  const readText = useWindowTexts();
  const describeAnswer = (): string => {
    if (props.question.isChecking()) return readText('help.tutorial.name.wait_while_checking');
    const answer = props.question.answer();
    return answer
      ? readText(VERDICT_TEXTS[answer.verdict], { name: answer.name })
      : readText('help.tutorial.name.info');
  };
  return (
    <>
      <output>{describeAnswer()}</output>
      <div class={styles['suggestions']}>
        <For each={props.question.answer()?.suggestions}>
          {(name) => (
            <button type="button" onClick={() => props.onTakeSuggestion(name)}>
              {name}
            </button>
          )}
        </For>
      </div>
    </>
  );
};
