import type { RoomVisit } from './room-change.ts';

export const NO_VISIT: RoomVisit = {
  phase: 'outside',
  roomId: 0,
  details: undefined,
  refusal: undefined,
  queue: undefined,
  hasTriedPassword: false,
};

const PHASES_WITHOUT_QUEUE: ReadonlySet<RoomVisit['phase']> = new Set(['outside', 'inside']);

export const startVisit = (previous: RoomVisit, roomId: number, hasTriedPassword: boolean): RoomVisit => ({
  phase: 'entering',
  roomId,
  details: roomId === previous.roomId ? previous.details : undefined,
  refusal: undefined,
  queue: undefined,
  hasTriedPassword,
});

export const placeInQueue = (visit: RoomVisit, queue: RoomVisit['queue']): RoomVisit =>
  PHASES_WITHOUT_QUEUE.has(visit.phase)
    ? visit
    : { ...visit, phase: visit.phase === 'spectating' ? 'spectating' : 'queueing', queue };
