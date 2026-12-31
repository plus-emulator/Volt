import type { Quiz } from '@volt/world';
import { createMemo, createSignal } from 'solid-js';
import { followSource } from '../follow-source.ts';
import type { SafetyControls } from '../safety-controls.ts';
import { readQuestion } from './read-question.ts';

export type QuizAnswers = ReadonlyMap<number, string>;

export const createQuizAttempt = (quiz: () => Quiz, { commands, loadQuizTexts, quizzes }: SafetyControls) => {
  const texts = createMemo(loadQuizTexts);
  const questions = createMemo(() => quiz().questionIds.map((id) => readQuestion(texts(), quiz().code, id)));
  const wrongIds = followSource(quizzes, (source) => source.wrongIds);
  const [position, setPosition] = createSignal(0);
  const [answers, setAnswers] = createSignal<QuizAnswers>(new Map());
  const [isReviewing, setIsReviewing] = createSignal(false);
  const question = () => questions()[position()];
  const send = (): void =>
    commands.answerQuiz(
      quiz().code,
      quiz().questionIds.map((id) => Number(answers().get(id))),
    );
  const wrongQuestions = createMemo(() => questions().filter(({ id }) => wrongIds()?.includes(id)));
  return {
    answers,
    position,
    question,
    questions,
    wrongQuestions,
    stage: () => {
      if (isReviewing()) return 'review';
      if (wrongIds()) return wrongQuestions().length > 0 ? 'failed' : 'passed';
      return question() ? 'question' : 'wait';
    },
    canGoOn: () => answers().has(question()?.id ?? 0),
    answer: (questionId: number, answer: string): void => {
      setAnswers((known) => new Map(known).set(questionId, answer));
    },
    goBack: (): void => {
      setPosition(position() - 1);
    },
    goOn: (): void => {
      if (position() + 1 < questions().length) setPosition(position() + 1);
      else send();
    },
    review: (): void => {
      setIsReviewing(true);
    },
  };
};

export type QuizAttempt = ReturnType<typeof createQuizAttempt>;
