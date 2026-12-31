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

const listFollowUps = (question: PollQuestion, answer: readonly string[]): readonly PollQuestion[] => {
  if (question.kind !== 'single') return [];
  const chosenCategory = question.choices.find(({ value }) => answer.includes(value))?.category ?? 0;
  const followUp = question.followUps.find(({ category }) => category > 0 && category === chosenCategory);
  return followUp ? [followUp] : [];
};

export const countQuestions = ({ questions }: Poll): number =>
  questions.length + questions.filter(({ followUps }) => followUps.length > 0).length;

export const findQuestionNumber = ({ questions }: Poll, questionId: number): number =>
  questions.findIndex(
    ({ followUps, id }) => id === questionId || followUps.some((followUp) => followUp.id === questionId),
  ) + 1;

export const findNextQuestion = ({ questions }: Poll, answers: PollAnswers): PollQuestion | undefined =>
  questions
    .flatMap((question) => [question, ...listFollowUps(question, answers.get(question.id) ?? [])])
    .find(({ id }) => !answers.has(id));
