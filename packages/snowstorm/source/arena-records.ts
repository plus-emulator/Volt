import type { ArenaRecord } from '@volt/world';
import {
  ACTIVITIES,
  type ArenaObject,
  type Contestant,
  type Snowball,
  type SnowballMachine,
  type SnowballPile,
  THROW_STYLES,
  type Tree,
  UNKNOWN_TEAM,
} from './arena-objects.ts';

const TYPES_BY_KIND = { snowball: 1, tree: 2, pile: 3, machine: 4, contestant: 5 } as const;
const PLAYED_BY_A_PERSON = 0;

type NumberSource = () => number;

const readSnowball = (next: NumberSource): Snowball => ({
  kind: 'snowball',
  id: next(),
  x: next(),
  y: next(),
  z: next(),
  angle: next(),
  style: THROW_STYLES[next()] ?? 'quick',
  subturnsLeft: next(),
  throwerId: next(),
  halfFlight: next(),
  speed: next(),
  team: UNKNOWN_TEAM,
});

const readTree = (next: NumberSource): Tree => ({
  kind: 'tree',
  id: next(),
  x: next(),
  y: next(),
  rotation: next(),
  height: next(),
  furnitureId: next(),
  mostHits: next(),
  hits: next(),
});

const readPile = (next: NumberSource): SnowballPile => ({
  kind: 'pile',
  id: next(),
  x: next(),
  y: next(),
  mostSnowballs: next(),
  snowballCount: next(),
  furnitureId: next(),
});

const readMachine = (next: NumberSource): SnowballMachine => ({
  kind: 'machine',
  id: next(),
  x: next(),
  y: next(),
  rotation: next(),
  mostSnowballs: next(),
  snowballCount: next(),
  furnitureId: next(),
});

const readActivity = (next: NumberSource): Pick<Contestant, 'activity' | 'activitySubturns'> => {
  next();
  return { activitySubturns: next(), activity: ACTIVITIES[next()] ?? 'ready' };
};

const readContestant = (
  next: NumberSource,
  [name = '', , figure = '', gender = '']: readonly string[],
): Contestant => ({
  kind: 'contestant',
  id: next(),
  x: next(),
  y: next(),
  tile: { x: next(), y: next() },
  rotation: next(),
  hitPoints: next(),
  snowballCount: next(),
  ...readActivity(next),
  nextTile: { x: next(), y: next() },
  goalX: next(),
  goalY: next(),
  score: next(),
  team: next(),
  playerId: next(),
  name,
  figure,
  gender,
  subturnsToNextThrow: 0,
  isRunning: false,
});

const READERS_BY_TYPE: ReadonlyMap<number, (next: NumberSource, texts: readonly string[]) => ArenaObject> = new Map<
  number,
  (next: NumberSource, texts: readonly string[]) => ArenaObject
>([
  [TYPES_BY_KIND.snowball, readSnowball],
  [TYPES_BY_KIND.tree, readTree],
  [TYPES_BY_KIND.pile, readPile],
  [TYPES_BY_KIND.machine, readMachine],
  [TYPES_BY_KIND.contestant, readContestant],
]);

export const readArenaObject = ({ numbers, texts }: ArenaRecord): ArenaObject => {
  const values = numbers.values();
  const next = (): number => values.next().value ?? 0;
  const type = next();
  const readObject = READERS_BY_TYPE.get(type);
  if (!readObject) throw new RangeError(`Arena object type ${type} is unknown`);
  return readObject(next, texts);
};

const listContestantNumbers = (contestant: Contestant): readonly number[] => {
  const { id, nextTile, tile, x, y } = contestant;
  return [
    id,
    x,
    y,
    tile.x,
    tile.y,
    contestant.rotation,
    contestant.hitPoints,
    contestant.snowballCount,
    PLAYED_BY_A_PERSON,
    contestant.activitySubturns,
    ACTIVITIES.indexOf(contestant.activity),
    nextTile.x,
    nextTile.y,
    contestant.goalX,
    contestant.goalY,
    contestant.score,
    contestant.team,
    contestant.playerId,
  ];
};

const listSnowballNumbers = (snowball: Snowball): readonly number[] => {
  const { angle, halfFlight, id, speed, style, subturnsLeft, throwerId, x, y, z } = snowball;
  return [id, x, y, z, angle, THROW_STYLES.indexOf(style), subturnsLeft, throwerId, halfFlight, speed];
};

const listOwnNumbers = (object: ArenaObject): readonly number[] => {
  if (object.kind === 'contestant') return listContestantNumbers(object);
  if (object.kind === 'snowball') return listSnowballNumbers(object);
  const { furnitureId, id, x, y } = object;
  if (object.kind === 'pile') return [id, x, y, object.mostSnowballs, object.snowballCount, furnitureId];
  if (object.kind === 'tree') {
    return [id, x, y, object.rotation, object.height, furnitureId, object.mostHits, object.hits];
  }
  return [id, x, y, object.rotation, object.mostSnowballs, object.snowballCount, furnitureId];
};

export const listNumbers = (object: ArenaObject): readonly number[] => [
  TYPES_BY_KIND[object.kind],
  ...listOwnNumbers(object),
];
