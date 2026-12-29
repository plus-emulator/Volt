const TABLE_BITS = 8;
const FRACTION_BITS = 4;
const INTEGER_BITS = 32;

export const divide = (dividend: number, divisor: number): number => Math.trunc(dividend / divisor);

export const findSquareRoot = (square: number): number => {
  const spareBits = INTEGER_BITS - Math.clz32(square) - TABLE_BITS;
  const halvings = Math.max(0, Math.ceil(spareBits / 2));
  const leadingRoot = Math.floor(Math.sqrt(square >> (2 * halvings)) * 2 ** FRACTION_BITS);
  return (leadingRoot << halvings) >> FRACTION_BITS;
};
