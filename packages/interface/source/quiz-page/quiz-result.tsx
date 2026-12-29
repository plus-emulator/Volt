import type { Quiz } from '@volt/world';
import { For, Show } from 'solid-js';
import type { QuizTexts } from './read-question.ts';

interface QuizResultProps {
  readonly quiz: Quiz;
  readonly wrongIds: readonly number[];
  readonly answers: readonly number[];
  readonly texts: QuizTexts;
}

export const QuizResult = (props: QuizResultProps) => {
  const total = () => props.quiz.questionIds.length;
  const explain = (questionId: number): string => {
    const answer = props.answers[props.quiz.questionIds.indexOf(questionId)];
    return props.texts.get(`quiz.${props.quiz.code}.explanation.${questionId}.${answer}`) ?? '';
  };
  return (
    <Show when={props.wrongIds.length > 0} fallback="Every answer is right. You earned the badge!">
      <span>
        You had {total() - props.wrongIds.length} of {total()} right. You can try again later.
      </span>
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
