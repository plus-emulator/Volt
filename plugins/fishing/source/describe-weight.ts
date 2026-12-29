const GRAMS_PER_KILOGRAM = 1000;

export const describeWeight = (grams: number): string =>
  grams < GRAMS_PER_KILOGRAM ? `${grams} g` : `${(grams / GRAMS_PER_KILOGRAM).toFixed(2)} kg`;
