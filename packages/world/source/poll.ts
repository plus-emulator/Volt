export interface PollOffer {
  readonly pollId: number;
  readonly title: string;
  readonly summary: string;
}

export interface PollChoice {
  readonly value: string;
  readonly title: string;
  readonly category: number;
}

export interface PollQuestion {
  readonly id: number;
  readonly text: string;
  readonly kind: 'single' | 'several' | 'text';
  readonly category: number;
  readonly choices: readonly PollChoice[];
  readonly followUps: readonly PollQuestion[];
}

export interface Poll {
  readonly id: number;
  readonly title: string;
  readonly farewell: string;
  readonly questions: readonly PollQuestion[];
}

export type PollAnswers = ReadonlyMap<number, readonly string[]>;

const listFollowUps = ({ choices, followUps }: PollQuestion, answer: readonly string[]): readonly PollQuestion[] => {
  const chosen = choices.filter(({ value }) => answer.includes(value));
  const chosenCategories = new Set(chosen.map(({ category }) => category));
  return followUps.filter(({ category }) => category > 0 && chosenCategories.has(category));
};

export const countQuestions = ({ questions }: Poll): number =>
  questions.length + questions.filter(({ followUps }) => followUps.length > 0).length;

export const findNextQuestion = ({ questions }: Poll, answers: PollAnswers): PollQuestion | undefined =>
  questions
    .flatMap((question) => [question, ...listFollowUps(question, answers.get(question.id) ?? [])])
    .find(({ id }) => !answers.has(id));
