import type { Quiz } from '@volt/world';
import { createMemo, createSignal, Match, Switch } from 'solid-js';
import { followSource } from '../follow-source.ts';
import type { SafetyControls } from '../safety-controls.ts';
import { QuizQuestionForm } from './quiz-question-form.tsx';
import { type QuizAnswers, QuizResult } from './quiz-result.tsx';
import { type QuizTexts, readQuestion } from './read-question.ts';

interface OpenQuizProps {
  readonly quiz: Quiz;
  readonly texts: QuizTexts;
  readonly controls: SafetyControls;
}

export const OpenQuiz = (props: OpenQuizProps) => {
  const { commands, quizzes } = props.controls;
  const [position, setPosition] = createSignal(0);
  const [answers, setAnswers] = createSignal<QuizAnswers>(new Map());
  const wrongIds = followSource(quizzes, (source) => source.wrongIds);
  const question = createMemo(() => {
    const questionId = props.quiz.questionIds[position()];
    return questionId === undefined ? undefined : readQuestion(props.texts, props.quiz.code, questionId);
  });
  let hasSubmitted = false;
  const goOn = (): void => {
    const next = position() + 1;
    setPosition(next);
    if (hasSubmitted || next !== props.quiz.questionIds.length) return;
    hasSubmitted = true;
    commands.answerQuiz(
      props.quiz.code,
      props.quiz.questionIds.map((questionId) => Number(answers().get(questionId))),
    );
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
          <QuizQuestionForm
            quiz={props.quiz}
            position={position()}
            question={asked}
            answer={answers().get(asked.id)}
            onAnswer={(answer) => setAnswers((known) => new Map(known).set(asked.id, answer))}
            onPrevious={() => setPosition(position() - 1)}
            onNext={goOn}
          />
        )}
      </Match>
    </Switch>
  );
};
