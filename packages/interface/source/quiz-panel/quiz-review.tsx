import { For } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import type { QuizAnswers } from './create-quiz-attempt.ts';
import { QuizMark } from './quiz-mark.tsx';
import styles from './quiz-review.module.css';
import type { QuizQuestion } from './read-question.ts';

interface QuizReviewProps {
  readonly questions: readonly QuizQuestion[];
  readonly answers: QuizAnswers;
  readonly markUrl: string | undefined;
}

export const QuizReview = (props: QuizReviewProps) => {
  const answerTo = ({ id }: QuizQuestion): string => props.answers.get(id) ?? '';
  return (
    <ul class={styles['review']}>
      <For each={props.questions}>
        {(question) => (
          <li>
            <h3>{question.text}</h3>
            <p class={styles['answer']}>
              <ArtIcon name="help-wrong-answer" title="" />
              {question.choices.find(({ value }) => value === answerTo(question))?.title}
            </p>
            <div class={styles['explanation']}>
              <QuizMark url={props.markUrl} dove="help-dove-explaining" />
              <p>{question.explanations.get(answerTo(question))}</p>
            </div>
          </li>
        )}
      </For>
    </ul>
  );
};
