const HALF = 2 ** 32;
const START_HIGH = 0xcbf29ce4;
const START_LOW = 0x84222325;
const PRIME_LOW = 0x1b3;
const PRIME_HIGH = 0x100;

const writeHalf = (half: number): string => half.toString(16).padStart(8, '0');

export const hashText = (text: string): string => {
  let high = START_HIGH;
  let low = START_LOW;
  const mix = (byte: number): void => {
    const mixed = (low ^ byte) >>> 0;
    const product = mixed * PRIME_LOW;
    high = (high * PRIME_LOW + Math.floor(product / HALF) + mixed * PRIME_HIGH) % HALF;
    low = product % HALF;
  };
  for (let position = 0; position < text.length; position += 1) {
    const unit = text.charCodeAt(position);
    mix(unit & 0xff);
    mix(unit >>> 8);
  }
  return `${writeHalf(high)}${writeHalf(low)}`;
};
