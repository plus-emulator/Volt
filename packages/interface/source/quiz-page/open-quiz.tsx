import type { Quiz } from '@volt/world';
import { createMemo, createSignal, Match, Switch } from 'solid-js';
import { followSource } from '../follow-source.ts';
import { PollQuestionForm } from '../poll-panel/poll-question-form.tsx';
import type { SafetyControls } from '../safety-controls.ts';
import { useWindowTexts } from '../window-texts.tsx';
import { findQuizKeys } from './quiz-keys.ts';
import { QuizResult } from './quiz-result.tsx';
import { type QuizTexts, readQuestion } from './read-question.ts';

interface OpenQuizProps {
  readonly quiz: Quiz;
  readonly texts: QuizTexts;
  readonly controls: SafetyControls;
}

export const OpenQuiz = (props: OpenQuizProps) => {
  const readText = useWindowTexts();
  const { commands, quizzes } = props.controls;
  const [answers, setAnswers] = createSignal<readonly number[]>([]);
  const wrongIds = followSource(quizzes, (source) => source.wrongIds);
  const question = createMemo(() => {
    const questionId = props.quiz.questionIds[answers().length];
    return questionId === undefined ? undefined : readQuestion(props.texts, props.quiz.code, questionId);
  });
  const answer = (choice: number): void => {
    const given = [...answers(), choice];
    setAnswers(given);
    if (given.length === props.quiz.questionIds.length) commands.answerQuiz(props.quiz.code, given);
  };
  return (
    <Switch fallback="Checking your answers…">
      <Match when={props.quiz.questionIds.length === 0}>
        You took this quiz not long ago. Come back later to take it again.
      </Match>
      <Match when={wrongIds()}>
        {(wrong) => <QuizResult quiz={props.quiz} wrongIds={wrong()} answers={answers()} texts={props.texts} />}
      </Match>
      <Match when={question()} keyed>
        {(asked) => (
          <>
            <span>
              {readText(findQuizKeys(props.quiz.code).page, {
                current_page: answers().length + 1,
                page_count: props.quiz.questionIds.length,
              })}
            </span>
            <PollQuestionForm
              question={asked}
              answerTitle={readText('habbo.way.next.button')}
              onAnswer={([choice]) => answer(Number(choice))}
            />
          </>
        )}
      </Match>
    </Switch>
  );
};
