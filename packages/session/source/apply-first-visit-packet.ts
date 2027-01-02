import type { FirstVisit, FirstVisitStep } from '@volt/world';
import { createApplier } from './packet-appliers.ts';
import { NAME_ACCEPTED } from './name-outcomes.ts';

const BEGINNER_LEVEL = 2;
const STEPS: ReadonlyMap<number, FirstVisitStep> = new Map([
  [0, 'style'],
  [1, 'room'],
]);

export const applyFirstVisitPacket = createApplier<FirstVisit>({
  loginAccepted: (firstVisit, { suggestedActions }) =>
    firstVisit.open([...STEPS].filter(([action]) => suggestedActions.includes(action)).map(([, step]) => step)),
  experienceGiven: (firstVisit, { level }) => firstVisit.judgeExperience(level === BEGINNER_LEVEL),
  nameChanged: (firstVisit, { outcome }) => {
    if (outcome === NAME_ACCEPTED) firstVisit.finish('style');
  },
  firstRoomChosen: (firstVisit) => firstVisit.finish('room'),
});
