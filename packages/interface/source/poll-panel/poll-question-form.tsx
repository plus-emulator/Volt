import type { PollChoice, PollQuestion } from '@volt/world';
import { createSignal, For, Show } from 'solid-js';
import { ButtonRow } from '../button-row/button-row.tsx';
import { CheckField } from '../check-field/check-field.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import { LongTextField } from '../text-field/long-text-field.tsx';

export interface AskedQuestion extends Pick<PollQuestion, 'kind' | 'text'> {
  readonly choices: readonly Pick<PollChoice, 'title' | 'value'>[];
}

interface PollQuestionFormProps {
  readonly question: AskedQuestion;
  readonly onAnswer: (answers: readonly string[]) => void;
}

const LONGEST_ANSWER = 500;

export const PollQuestionForm = (props: PollQuestionFormProps) => {
  const [answers, setAnswers] = createSignal<readonly string[]>([]);
  const choose = (value: string, isChosen: boolean): void => {
    setAnswers((known) => {
      const others = props.question.kind === 'single' ? [] : known.filter((chosen) => chosen !== value);
      return isChosen ? [...others, value] : others;
    });
  };
  const hasAnswer = () => answers().some((answer) => answer.trim() !== '');
  return (
    <>
      <strong>{props.question.text}</strong>
      <Show when={props.question.kind === 'several'}>
        <p>You can choose more than one.</p>
      </Show>
      <For
        each={props.question.choices}
        fallback={
          <LongTextField
            label={props.question.text}
            text={answers()[0] ?? ''}
            longestText={LONGEST_ANSWER}
            onInput={(text) => setAnswers([text])}
          />
        }
      >
        {(choice) => (
          <CheckField
            title={choice.title}
            isOnlyChoice={props.question.kind === 'single'}
            isChecked={answers().includes(choice.value)}
            onChange={(isChosen) => choose(choice.value, isChosen)}
          />
        )}
      </For>
      <ButtonRow>
        <PushButton isMainAction isDisabled={!hasAnswer()} onPress={() => props.onAnswer(answers())}>
          Next
        </PushButton>
      </ButtonRow>
    </>
  );
};
