import type { Quiz } from '@volt/world';
import { For, Show } from 'solid-js';
import { useWindowTexts } from '../window-texts.tsx';
import { findQuizKeys } from './quiz-keys.ts';
import type { QuizTexts } from './read-question.ts';

interface QuizResultProps {
  readonly quiz: Quiz;
  readonly wrongIds: readonly number[];
  readonly answers: readonly number[];
  readonly texts: QuizTexts;
}

export const QuizResult = (props: QuizResultProps) => {
  const readText = useWindowTexts();
  const keys = () => findQuizKeys(props.quiz.code);
  const total = () => props.quiz.questionIds.length;
  const explain = (questionId: number): string => {
    const answer = props.answers[props.quiz.questionIds.indexOf(questionId)];
    return props.texts.get(`quiz.${props.quiz.code}.explanation.${questionId}.${answer}`) ?? '';
  };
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
