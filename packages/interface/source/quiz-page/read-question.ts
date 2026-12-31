import type { SelectOption } from '../select-field/select-field.tsx';

export type QuizTexts = ReadonlyMap<string, string>;

export interface QuizQuestion {
  readonly id: number;
  readonly text: string;
  readonly choices: readonly SelectOption<string>[];
}

export const readQuestion = (texts: QuizTexts, code: string, questionId: number): QuizQuestion => {
  const answerPrefix = `quiz.${code}.answer.${questionId}.`;
  return {
    id: questionId,
    text: texts.get(`quiz.${code}.question.${questionId}`) ?? '',
    choices: [...texts]
      .filter(([key]) => key.startsWith(answerPrefix))
      .map(([key, title]) => ({ value: key.slice(answerPrefix.length), title })),
  };
};
