import { Subscribable } from './subscribable.ts';

export const QUIZ_CODES = ['HabboWay1', 'SafetyQuiz1'] as const;

export type QuizCode = (typeof QUIZ_CODES)[number];

export interface Quiz {
  readonly code: string;
  readonly questionIds: readonly number[];
}

export class Quizzes extends Subscribable {
  #started: Quiz | undefined;
  #wrongIds: readonly number[] | undefined;

  get started(): Quiz | undefined {
    return this.#started;
  }

  get wrongIds(): readonly number[] | undefined {
    return this.#wrongIds;
  }

  start(quiz: Quiz | undefined): void {
    this.#started = quiz;
    this.#wrongIds = undefined;
    this.announce();
  }

  grade(wrongIds: readonly number[]): void {
    this.#wrongIds = wrongIds;
    this.announce();
  }
}
