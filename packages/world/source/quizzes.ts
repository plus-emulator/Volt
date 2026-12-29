export const QUIZ_CODES = ['HabboWay1', 'SafetyQuiz1'] as const;

export type QuizCode = (typeof QUIZ_CODES)[number];

export interface Quiz {
  readonly code: string;
  readonly questionIds: readonly number[];
}

export class Quizzes {
  #started: Quiz | undefined;
  #wrongIds: readonly number[] | undefined;
  readonly #listeners = new Set<() => void>();

  get started(): Quiz | undefined {
    return this.#started;
  }

  get wrongIds(): readonly number[] | undefined {
    return this.#wrongIds;
  }

  subscribe(listener: () => void): () => void {
    this.#listeners.add(listener);
    return () => this.#listeners.delete(listener);
  }

  start(quiz: Quiz | undefined): void {
    this.#started = quiz;
    this.#wrongIds = undefined;
    this.#announce();
  }

  grade(wrongIds: readonly number[]): void {
    this.#wrongIds = wrongIds;
    this.#announce();
  }

  #announce(): void {
    for (const listener of this.#listeners) listener();
  }
}
