import type { Expression } from '@volt/world';

const EXPRESSIONS: readonly { readonly name: Expression['name']; readonly number: number }[] = [
  { name: 'wave', number: 1 },
  { name: 'kiss', number: 2 },
  { name: 'laugh', number: 3 },
  { name: 'respect', number: 7 },
  { name: 'sixSeven', number: 67 },
];

export const FALL_ASLEEP = 5;
export const JUMP = 6;

export const findExpressionName = (number: number): Expression['name'] | undefined =>
  EXPRESSIONS.find((expression) => expression.number === number)?.name;

export const findExpressionNumber = (name: Expression['name']): number =>
  EXPRESSIONS.find((expression) => expression.name === name)?.number ?? 0;
