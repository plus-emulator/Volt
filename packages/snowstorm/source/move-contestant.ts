import type { Tile } from '@volt/world';
import { findNeighbour, HALF_TILE, isSameTile, UNITS_PER_TILE } from './arena.ts';
import type { ArenaDraft } from './arena-draft.ts';
import type { Contestant } from './arena-objects.ts';
import { findAngle, findRotation, turnRotation } from './direction.ts';

const UNITS_PER_SUBTURN = 534;
const ARRIVAL_DISTANCE = 267;
const MOST_HIT_POINTS = 5;
const SHIELDED_SUBTURNS = 60;

export const canMove = ({ activity }: Contestant): boolean => activity === 'ready' || activity === 'shielded';

const stepTowards = (current: number, target: number): number =>
  current < target ? Math.min(target, current + UNITS_PER_SUBTURN) : Math.max(target, current - UNITS_PER_SUBTURN);

export const stopContestant = (contestant: Contestant): void => {
  contestant.tile = contestant.nextTile;
  contestant.x = contestant.tile.x * UNITS_PER_TILE;
  contestant.y = contestant.tile.y * UNITS_PER_TILE;
  contestant.goalX = contestant.x;
  contestant.goalY = contestant.y;
  contestant.isRunning = false;
};

const walk = (contestant: Contestant): void => {
  const targetX = contestant.nextTile.x * UNITS_PER_TILE;
  const targetY = contestant.nextTile.y * UNITS_PER_TILE;
  contestant.x = stepTowards(contestant.x, targetX);
  contestant.y = stepTowards(contestant.y, targetY);
  contestant.isRunning = true;
  if (Math.abs(targetX - contestant.x) + Math.abs(targetY - contestant.y) < ARRIVAL_DISTANCE) {
    contestant.tile = contestant.nextTile;
  }
};

const hasReachedGoal = ({ goalX, goalY, tile }: Contestant): boolean =>
  Math.abs(tile.x * UNITS_PER_TILE - goalX) < HALF_TILE && Math.abs(tile.y * UNITS_PER_TILE - goalY) < HALF_TILE;

const isGoal = ({ x, y }: Tile, { goalX, goalY }: Contestant): boolean =>
  x * UNITS_PER_TILE === goalX && y * UNITS_PER_TILE === goalY;

const finishActivity = (contestant: Contestant): void => {
  if (contestant.activity === 'stunned') {
    contestant.hitPoints = MOST_HIT_POINTS;
    contestant.activity = 'shielded';
    contestant.activitySubturns = SHIELDED_SUBTURNS;
    return;
  }
  if (contestant.activity === 'making') contestant.snowballCount += 1;
  contestant.activity = 'ready';
};

const runTimers = (contestant: Contestant): void => {
  if (contestant.activitySubturns === 1) finishActivity(contestant);
  contestant.activitySubturns = Math.max(0, contestant.activitySubturns - 1);
  contestant.subturnsToNextThrow = Math.max(0, contestant.subturnsToNextThrow - 1);
};

const startWalk = (draft: ArenaDraft, contestant: Contestant): void => {
  const { goalX, goalY, tile } = contestant;
  const straight = findRotation(findAngle(goalX - tile.x * UNITS_PER_TILE, goalY - tile.y * UNITS_PER_TILE));
  const rotation = [straight, turnRotation(straight, -1), turnRotation(straight, 1)].find((candidate) =>
    draft.findOpenNeighbour(tile, candidate),
  );
  const tileAhead = findNeighbour(draft.arena.findTile, tile, straight);
  if (rotation !== straight && tileAhead && isGoal(tileAhead, contestant)) {
    stopContestant(contestant);
    return;
  }
  const nextTile = rotation === undefined ? undefined : draft.findOpenNeighbour(tile, rotation);
  if (rotation === undefined || !nextTile) {
    contestant.isRunning = false;
    return;
  }
  draft.vacate(tile);
  draft.occupy(nextTile, contestant);
  contestant.nextTile = nextTile;
  contestant.rotation = rotation;
  walk(contestant);
};

export const advanceContestant = (draft: ArenaDraft, contestant: Contestant): void => {
  runTimers(contestant);
  if (!canMove(contestant)) contestant.isRunning = false;
  else if (!isSameTile(contestant.tile, contestant.nextTile)) walk(contestant);
  else if (hasReachedGoal(contestant)) contestant.isRunning = false;
  else startWalk(draft, contestant);
};
