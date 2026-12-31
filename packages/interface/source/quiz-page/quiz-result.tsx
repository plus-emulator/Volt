import type { Quiz } from '@volt/world';
import { For, Show } from 'solid-js';
import { useWindowTexts } from '../window-texts.tsx';
import { findQuizKeys } from './quiz-keys.ts';
import type { QuizTexts } from './read-question.ts';

export type QuizAnswers = ReadonlyMap<number, string>;

interface QuizResultProps {
  readonly quiz: Quiz;
  readonly wrongIds: readonly number[];
  readonly answers: QuizAnswers;
  readonly texts: QuizTexts;
}

export const QuizResult = (props: QuizResultProps) => {
  const readText = useWindowTexts();
  const keys = () => findQuizKeys(props.quiz.code);
  const total = () => props.quiz.questionIds.length;
  const explain = (questionId: number): string =>
    props.texts.get(`quiz.${props.quiz.code}.explanation.${questionId}.${props.answers.get(questionId)}`) ?? '';
  return (
    <Show when={props.wrongIds.length > 0} fallback={readText(keys().success, { question_count: total() })}>
      <span>{readText(keys().failure, { correct_count: total() - props.wrongIds.length, total_count: total() })}</span>
      <span>{readText(keys().advice)}</span>
      <For each={props.wrongIds}>
        {(questionId) => (
          <span>
            <strong>{props.texts.get(`quiz.${props.quiz.code}.question.${questionId}`)}</strong>
            <br />
            {explain(questionId)}
          </span>
        )}
      </For>
    </Show>
  );
};
