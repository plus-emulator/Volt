import type { PollChoice, PollQuestion } from '@volt/world';
import { createSignal, type Element as SolidElement, Match, Switch } from 'solid-js';
import { ButtonRow } from '../button-row/button-row.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import { RadioField } from '../radio-field/radio-field.tsx';
import { LongTextField } from '../text-field/long-text-field.tsx';
import { SeveralChoices } from './several-choices.tsx';

export interface AskedQuestion extends Pick<PollQuestion, 'kind' | 'text'> {
  readonly choices: readonly Pick<PollChoice, 'title' | 'value'>[];
}

interface PollQuestionFormProps {
  readonly question: AskedQuestion;
  readonly answerTitle: string;
  readonly children?: SolidElement;
  readonly onAnswer: (answers: readonly string[]) => void;
}

const LONGEST_ANSWER = 500;

export const PollQuestionForm = (props: PollQuestionFormProps) => {
  const [answers, setAnswers] = createSignal<readonly string[]>([]);
  const hasAnswer = () => answers().some((answer) => answer.trim() !== '');
  return (
    <>
      <Switch
        fallback={
          <>
            <strong>{props.question.text}</strong>
            <LongTextField
              label={props.question.text}
              text={answers()[0] ?? ''}
              longestText={LONGEST_ANSWER}
              onInput={(text) => setAnswers([text])}
            />
          </>
        }
      >
        <Match when={props.question.kind === 'single' && props.question.choices.length > 0}>
          <RadioField
            title={props.question.text}
            options={props.question.choices}
            value={answers()[0] ?? ''}
            onChange={(value) => setAnswers([value])}
          />
        </Match>
        <Match when={props.question.choices.length > 0}>
          <SeveralChoices
            title={props.question.text}
            choices={props.question.choices}
            chosen={answers()}
            onChange={setAnswers}
          />
        </Match>
      </Switch>
      <ButtonRow>
        {props.children}
        <PushButton isMainAction isDisabled={!hasAnswer()} onPress={() => props.onAnswer(answers())}>
          {props.answerTitle}
        </PushButton>
      </ButtonRow>
    </>
  );
};
