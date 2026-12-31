import type { WiredVariable } from '@volt/world';

const WHOLE_NUMBER = /^[-+]?\d+$/;
const PREFIXED_NUMBER = /^0(?:x[\da-f]+|b[01]+)$/i;

export type TypedValue =
  | { readonly kind: 'number'; readonly value: number }
  | { readonly kind: 'variable'; readonly found: readonly WiredVariable[] };

export const readTypedValue = (typed: string, variables: readonly WiredVariable[]): TypedValue => {
  if (WHOLE_NUMBER.test(typed) || PREFIXED_NUMBER.test(typed)) return { kind: 'number', value: Number(typed) };
  if (typed === '-' || typed === '+') return { kind: 'number', value: Number.NaN };
  const wanted = typed.toLowerCase();
  return { kind: 'variable', found: variables.filter(({ name }) => name.toLowerCase() === wanted) };
};
