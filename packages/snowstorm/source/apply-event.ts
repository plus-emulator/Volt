import type { ArenaEvent } from '@volt/world';
import { UNITS_PER_TILE } from './arena.ts';
import type { ArenaDraft } from './arena-draft.ts';
import type { Contestant } from './arena-objects.ts';
import { findAngle, findRotation } from './direction.ts';
import { createSnowball } from './fly-snowball.ts';
import { canMove, stopContestant } from './move-contestant.ts';

const ARENA_EVENTS = {
  contestantLeft: 1,
  goalChosen: 2,
  thrownAtContestant: 3,
  thrownAtTile: 4,
  makingStarted: 7,
  snowballLaunched: 8,
  machineRefilled: 11,
  snowballTaken: 12,
  rayGunFired: 100,
} as const;

export const MOST_SNOWBALLS = 5;
const SUBTURNS_TO_MAKE_SNOWBALL = 20;
const SUBTURNS_BETWEEN_THROWS = 5;
const AUTOMATIC_THROW = 3;

type Numbers = ArenaEvent['numbers'];
type EventAction = (draft: ArenaDraft, numbers: Numbers) => void;

interface EventRule {
  readonly namedObjects: readonly number[];
  readonly apply: EventAction;
}

export const canThrow = (contestant: Contestant): boolean =>
  contestant.snowballCount > 0 && contestant.subturnsToNextThrow < 1 && canMove(contestant);

export const canMakeSnowball = (contestant: Contestant): boolean =>
  contestant.snowballCount < MOST_SNOWBALLS && canMove(contestant);

const chooseGoal = (contestant: Contestant, goalX: number, goalY: number): void => {
  if (contestant.activity === 'making') {
    contestant.activity = 'ready';
    contestant.activitySubturns = 0;
  }
  if (!canMove(contestant)) return;
  contestant.goalX = goalX;
  contestant.goalY = goalY;
};

const throwTowards = (contestant: Contestant, targetX: number, targetY: number): void => {
  contestant.subturnsToNextThrow = SUBTURNS_BETWEEN_THROWS;
  if (contestant.snowballCount < 1) return;
  stopContestant(contestant);
  contestant.rotation = findRotation(findAngle(targetX - contestant.x, targetY - contestant.y));
  contestant.snowballCount -= 1;
};

const startMakingSnowball = (contestant: Contestant): void => {
  if (!canMakeSnowball(contestant)) return;
  contestant.activity = 'making';
  contestant.activitySubturns = SUBTURNS_TO_MAKE_SNOWBALL;
  stopContestant(contestant);
};

const takeSnowball = (draft: ArenaDraft, contestant: Contestant, sourceId: number): void => {
  const source = draft.findSource(sourceId);
  if (!source || source.snowballCount === 0 || contestant.snowballCount >= MOST_SNOWBALLS) return;
  source.snowballCount -= 1;
  contestant.snowballCount += 1;
  if (source.kind === 'pile' && source.snowballCount === 0) draft.vacateUnder(source);
};

const fireRayGun = (draft: ArenaDraft, contestant: Contestant, [, furnitureId, firstSnowballId = 0]: Numbers): void => {
  const rayGun = draft.arena.rayGuns.find((candidate) => candidate.furnitureId === furnitureId);
  if (!rayGun) return;
  draft.firedRayGunIds.push(rayGun.furnitureId);
  contestant.rotation = rayGun.rotation;
  contestant.subturnsToNextThrow = SUBTURNS_BETWEEN_THROWS;
  for (const [position, { x, y }] of rayGun.targets.entries()) {
    draft.launch(
      createSnowball({
        snowballId: firstSnowballId + position,
        thrower: contestant,
        targetX: x * UNITS_PER_TILE,
        targetY: y * UNITS_PER_TILE,
        styleNumber: AUTOMATIC_THROW,
      }),
    );
  }
};

const refillMachine = (draft: ArenaDraft, machineId: number): void => {
  const machine = draft.find(machineId);
  if (machine?.kind === 'machine' && machine.snowballCount < machine.mostSnowballs) machine.snowballCount += 1;
};

const throwAtContestant = (draft: ArenaDraft, thrower: Contestant, targetId: number): void => {
  const target = draft.findContestant(targetId);
  if (target) throwTowards(thrower, target.x, target.y);
};

const byContestant =
  (act: (contestant: Contestant, numbers: Numbers, draft: ArenaDraft) => void, place = 0): EventAction =>
  (draft, numbers) => {
    const contestant = draft.findContestant(numbers[place] ?? 0);
    if (contestant) act(contestant, numbers, draft);
  };

const EVENT_RULES: Readonly<Record<number, EventRule>> = {
  [ARENA_EVENTS.contestantLeft]: {
    namedObjects: [0],
    apply: byContestant((contestant, _numbers, draft) => draft.dismiss(contestant)),
  },
  [ARENA_EVENTS.goalChosen]: {
    namedObjects: [0],
    apply: byContestant((contestant, [, x = 0, y = 0]) => chooseGoal(contestant, x, y)),
  },
  [ARENA_EVENTS.thrownAtContestant]: {
    namedObjects: [0, 1],
    apply: byContestant((contestant, [, targetId = 0], draft) => throwAtContestant(draft, contestant, targetId)),
  },
  [ARENA_EVENTS.thrownAtTile]: {
    namedObjects: [0],
    apply: byContestant((contestant, [, x = 0, y = 0]) => throwTowards(contestant, x, y)),
  },
  [ARENA_EVENTS.makingStarted]: { namedObjects: [0], apply: byContestant(startMakingSnowball) },
  [ARENA_EVENTS.snowballLaunched]: {
    namedObjects: [1],
    apply: byContestant((thrower, [snowballId = 0, , targetX = 0, targetY = 0, styleNumber = 0], draft) => {
      draft.launch(createSnowball({ snowballId, thrower, targetX, targetY, styleNumber }));
    }, 1),
  },
  [ARENA_EVENTS.machineRefilled]: {
    namedObjects: [0],
    apply: (draft, [machineId = 0]) => refillMachine(draft, machineId),
  },
  [ARENA_EVENTS.snowballTaken]: {
    namedObjects: [0, 1],
    apply: byContestant((contestant, [, sourceId = 0], draft) => takeSnowball(draft, contestant, sourceId)),
  },
  [ARENA_EVENTS.rayGunFired]: {
    namedObjects: [0],
    apply: byContestant((contestant, numbers, draft) => fireRayGun(draft, contestant, numbers)),
  },
};

export const canApplyEvent = (draft: ArenaDraft, { numbers, type }: ArenaEvent): boolean =>
  EVENT_RULES[type]?.namedObjects.every((place) => draft.find(numbers[place] ?? 0)) ?? false;

export const applyEvent = (draft: ArenaDraft, { numbers, type }: ArenaEvent): void =>
  EVENT_RULES[type]?.apply(draft, numbers);
