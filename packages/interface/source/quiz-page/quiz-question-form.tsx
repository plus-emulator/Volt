import { ButtonRow } from '../button-row/button-row.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import { RadioField } from '../radio-field/radio-field.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import type { QuizQuestion } from './read-question.ts';

interface QuizQuestionFormProps {
  readonly question: QuizQuestion;
  readonly answer: string | undefined;
  readonly isFirst: boolean;
  readonly onAnswer: (answer: string) => void;
  readonly onPrevious: () => void;
  readonly onNext: () => void;
}

export const QuizQuestionForm = (props: QuizQuestionFormProps) => {
  const readText = useWindowTexts();
  return (
    <>
      <RadioField
        title={props.question.text}
        options={props.question.choices}
        value={props.answer ?? ''}
        onChange={props.onAnswer}
      />
      <ButtonRow>
        <PushButton isDisabled={props.isFirst} onPress={props.onPrevious}>
          {readText('habbo.way.previous.button')}
        </PushButton>
        <PushButton isMainAction isDisabled={props.answer === undefined} onPress={props.onNext}>
          {readText('habbo.way.next.button')}
        </PushButton>
      </ButtonRow>
    </>
  );
};
