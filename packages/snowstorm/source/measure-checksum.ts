import type { ArenaObject } from './arena-objects.ts';
import { listNumbers } from './arena-records.ts';

const SEED_OF_FIRST_TURN = -1;

const scramble = (turn: number): number => {
  const seed = turn || SEED_OF_FIRST_TURN;
  const mixed = seed ^ (seed << 13);
  const folded = mixed ^ (mixed >> 17);
  return folded ^ (folded << 5);
};

export const measureChecksum = (turn: number, objects: Iterable<ArenaObject>): number => {
  let checksum = scramble(turn);
  for (const object of objects) {
    for (const [position, value] of listNumbers(object).entries()) checksum += Math.imul(value, position + 1);
  }
  return checksum | 0;
};
