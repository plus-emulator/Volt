export type Guard<Value> = (value: unknown) => value is Value;

export const isText = (value: unknown): value is string => typeof value === 'string';

export const isNumber = (value: unknown): value is number => typeof value === 'number';

export const isTrueOrFalse = (value: unknown): value is boolean => typeof value === 'boolean';

export const isNothingOr =
  <Value>(isValue: Guard<Value>): Guard<Value | null> =>
  (value): value is Value | null =>
    value === null || isValue(value);

export const isMissingOr =
  <Value>(isValue: Guard<Value>): Guard<Value | undefined> =>
  (value): value is Value | undefined =>
    value === undefined || isValue(value);

export const isListOf =
  <Entry>(isEntry: Guard<Entry>, mostEntries = Infinity): Guard<readonly Entry[]> =>
  (value): value is readonly Entry[] =>
    Array.isArray(value) && value.length <= mostEntries && value.every(isEntry);

export const isDictionaryOf =
  <Entry>(isEntry: Guard<Entry>): Guard<Readonly<Record<string, Entry>>> =>
  (value): value is Readonly<Record<string, Entry>> =>
    typeof value === 'object' && value !== null && Object.values(value).every(isEntry);

export const isOneOf =
  <Choice extends string>(...choices: readonly Choice[]): Guard<Choice> =>
  (value): value is Choice =>
    choices.some((choice) => choice === value);

export const isRecordOf =
  <Shape extends object>(guards: { readonly [Name in keyof Shape]-?: Guard<Shape[Name]> }): Guard<Shape> =>
  (value): value is Shape => {
    if (typeof value !== 'object' || value === null) return false;
    const fields = new Map<string, unknown>(Object.entries(value));
    return Object.entries<Guard<unknown>>(guards).every(([name, isField]) => isField(fields.get(name)));
  };
