import type { ArenaObject, ArenaState, Contestant } from '@volt/snowstorm';

export const isContestant = (object: ArenaObject): object is Contestant => object.kind === 'contestant';

export const findContestant = ({ objects }: ArenaState, playerId: number): Contestant | undefined =>
  objects.filter(isContestant).find((contestant) => contestant.playerId === playerId);
