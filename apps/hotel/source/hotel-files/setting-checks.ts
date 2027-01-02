export type Check = (value: unknown) => boolean;

export const isOptional =
  (isRight: Check): Check =>
  (value) =>
    value === undefined || isRight(value);

export const isCount = (value: unknown): value is number =>
  typeof value === 'number' && Number.isInteger(value) && value >= 0;
