import type { AskedQuestion } from '../poll-panel/poll-question-form.tsx';

export type QuizTexts = ReadonlyMap<string, string>;

export const readQuestion = (texts: QuizTexts, code: string, questionId: number): AskedQuestion => {
  const answerPrefix = `quiz.${code}.answer.${questionId}.`;
  return {
    text: texts.get(`quiz.${code}.question.${questionId}`) ?? '',
    kind: 'single',
    choices: [...texts]
      .filter(([key]) => key.startsWith(answerPrefix))
      .map(([key, title]) => ({ value: key.slice(answerPrefix.length), title })),
  };
};
