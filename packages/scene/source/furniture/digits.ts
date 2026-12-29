import type { FloorFurniture } from '@volt/world';
import { readStateNumber } from './furniture-animation.ts';

const SECONDS_PER_MINUTE = 60;
const DIGITS_BY_TAG: Readonly<Record<string, (count: number) => number>> = {
  ones_sprite: (score) => score,
  tens_sprite: (score) => score / 10,
  hundreds_sprite: (score) => score / 100,
  thousands_sprite: (score) => score / 1000,
  seconds_sprite: (seconds) => seconds % SECONDS_PER_MINUTE,
  ten_seconds_sprite: (seconds) => (seconds % SECONDS_PER_MINUTE) / 10,
  minutes_sprite: (seconds) => seconds / SECONDS_PER_MINUTE,
  ten_minutes_sprite: (seconds) => seconds / SECONDS_PER_MINUTE / 10,
};

export const isDigit = (layerTag: string): boolean => layerTag in DIGITS_BY_TAG;

export const findDigit = (layerTag: string, { numbers, state }: FloorFurniture): number => {
  const [votes] = numbers;
  const count = votes ?? readStateNumber(state);
  return count < 0 ? count : Math.floor(DIGITS_BY_TAG[layerTag]?.(count) ?? 0) % 10;
};
