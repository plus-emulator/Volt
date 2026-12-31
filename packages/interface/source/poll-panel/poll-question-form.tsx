import type { PollQuestion } from '@volt/world';
import { createSignal, type Element as SolidElement, Match, Switch } from 'solid-js';
import { ButtonRow } from '../button-row/button-row.tsx';
import { LookButton } from '../look-button/look-button.tsx';
import { RadioField } from '../radio-field/radio-field.tsx';
import { LongTextField } from '../text-field/long-text-field.tsx';
import { SeveralChoices } from './several-choices.tsx';

interface PollQuestionFormProps {
  readonly question: PollQuestion;
  readonly answerTitle: string;
  readonly children?: SolidElement;
  readonly onAnswer: (answers: readonly string[]) => void;
}

const LONGEST_ANSWER = 500;

export const PollQuestionForm = (props: PollQuestionFormProps) => {
  const [answers, setAnswers] = createSignal<readonly string[]>([]);
  const isSingleChoice = () => props.question.kind === 'single' && props.question.choices.length > 0;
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
        <Match when={isSingleChoice()}>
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
        <LookButton
          look="thick"
          isMainAction
          isDisabled={isSingleChoice() && answers().length === 0}
          onPress={() => props.onAnswer(answers())}
        >
          {props.answerTitle}
        </LookButton>
      </ButtonRow>
    </>
  );
};
