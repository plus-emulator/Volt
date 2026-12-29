export type Random = () => number;

const STATE_STEP = 0x6d2b79f5;
const NUMBER_RANGE = 2 ** 32;

export const createRandom = (seed: number): Random => {
  let state = seed;
  return () => {
    state = (state + STATE_STEP) | 0;
    const mixed = Math.imul(state ^ (state >>> 15), state | 1);
    const spread = mixed ^ (mixed + Math.imul(mixed ^ (mixed >>> 7), mixed | 61));
    return ((spread ^ (spread >>> 14)) >>> 0) / NUMBER_RANGE;
  };
};

export const choose = <Choice>(random: Random, choices: readonly Choice[]): Choice => {
  const choice = choices[Math.floor(random() * choices.length)];
  if (choice === undefined) throw new Error('There is nothing to choose from');
  return choice;
};
