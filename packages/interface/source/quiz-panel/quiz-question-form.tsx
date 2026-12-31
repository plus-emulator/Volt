import { HotelPicture } from '../hotel-picture/hotel-picture.tsx';
import { RadioField } from '../radio-field/radio-field.tsx';
import styles from './quiz-question-form.module.css';
import type { QuizQuestion } from './read-question.ts';

interface QuizQuestionFormProps {
  readonly question: QuizQuestion;
  readonly answer: string | undefined;
  readonly pictureUrl: string;
  readonly onAnswer: (answer: string) => void;
}

export const QuizQuestionForm = (props: QuizQuestionFormProps) => (
  <div class={styles['form']}>
    <div class={styles['question']}>
      <RadioField
        title={props.question.text}
        options={props.question.choices}
        value={props.answer ?? ''}
        onChange={props.onAnswer}
      />
    </div>
    <div class={styles['picture']}>
      <HotelPicture url={props.pictureUrl} />
    </div>
  </div>
);
