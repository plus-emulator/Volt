import type { SelectOption } from '../select-field/select-field.tsx';

export interface QuizQuestion {
  readonly id: number;
  readonly text: string;
  readonly choices: readonly SelectOption<string>[];
  readonly explanations: ReadonlyMap<string, string>;
}

const shuffle = <Entry>(entries: readonly Entry[]): readonly Entry[] =>
  entries
    .map((entry) => ({ entry, weight: Math.random() }))
    .toSorted((first, second) => first.weight - second.weight)
    .map(({ entry }) => entry);

const listByAnswer = (texts: ReadonlyMap<string, string>, prefix: string): readonly (readonly [string, string])[] =>
  [...texts.keys()]
    .filter((key) => key.startsWith(prefix))
    .map((key) => [key.slice(prefix.length), texts.get(key) ?? '']);

export const readQuestion = (texts: ReadonlyMap<string, string>, code: string, id: number): QuizQuestion => ({
  id,
  text: texts.get(`quiz.${code}.question.${id}`) ?? '',
  choices: shuffle(listByAnswer(texts, `quiz.${code}.answer.${id}.`)).map(([value, title]) => ({ value, title })),
  explanations: new Map(listByAnswer(texts, `quiz.${code}.explanation.${id}.`)),
});
