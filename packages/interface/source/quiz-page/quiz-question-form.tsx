import type { Quiz } from '@volt/world';
import { ButtonRow } from '../button-row/button-row.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import { RadioField } from '../radio-field/radio-field.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import { findQuizKeys } from './quiz-keys.ts';
import type { QuizQuestion } from './read-question.ts';

interface QuizQuestionFormProps {
  readonly quiz: Quiz;
  readonly position: number;
  readonly question: QuizQuestion;
  readonly answer: string | undefined;
  readonly onAnswer: (answer: string) => void;
  readonly onPrevious: () => void;
  readonly onNext: () => void;
}

export const QuizQuestionForm = (props: QuizQuestionFormProps) => {
  const readText = useWindowTexts();
  return (
    <>
      <span>
        {readText(findQuizKeys(props.quiz.code).page, {
          current_page: props.position + 1,
          page_count: props.quiz.questionIds.length,
        })}
      </span>
      <RadioField
        title={props.question.text}
        options={props.question.choices}
        value={props.answer ?? ''}
        onChange={props.onAnswer}
      />
      <ButtonRow>
        <PushButton isDisabled={props.position === 0} onPress={props.onPrevious}>
          {readText('habbo.way.previous.button')}
        </PushButton>
        <PushButton isMainAction isDisabled={props.answer === undefined} onPress={props.onNext}>
          {readText('habbo.way.next.button')}
        </PushButton>
      </ButtonRow>
    </>
  );
};
