import type { ArenaRecord, TurnReport } from '@volt/world';
import { applyEvent, canApplyEvent } from './apply-event.ts';
import type { Arena } from './arena.ts';
import { ArenaDraft, type ArenaState } from './arena-draft.ts';
import type { ArenaObject } from './arena-objects.ts';
import { readArenaObject } from './arena-records.ts';
import { advanceSnowball } from './fly-snowball.ts';
import { advanceContestant } from './move-contestant.ts';

const TEAMS = [1, 2];

const countTeamScores = (objects: readonly ArenaObject[]): readonly number[] =>
  TEAMS.map((team) =>
    objects.reduce(
      (score, object) => (object.kind === 'contestant' && object.team === team ? score + object.score : score),
      0,
    ),
  );

const recognizeTeams = (objects: readonly ArenaObject[]): readonly ArenaObject[] => {
  const teams = new Map(objects.map((object) => [object.id, object.kind === 'contestant' ? object.team : 0]));
  return objects.map((object) =>
    object.kind === 'snowball' ? { ...object, team: teams.get(object.throwerId) ?? object.team } : object,
  );
};

export const readArenaState = (turn: number, records: readonly ArenaRecord[]): ArenaState => {
  const objects = recognizeTeams(records.map(readArenaObject));
  return { turn, objects, teamScores: countTeamScores(objects), impacts: [], firedRayGunIds: [] };
};

export const runTurn = (arena: Arena, state: ArenaState, subturns: TurnReport['subturns']): readonly ArenaState[] => {
  const draft = new ArenaDraft(arena, state);
  const possibleEvents = subturns.map(({ events }) => events.filter((event) => canApplyEvent(draft, event)));
  return possibleEvents.map((events) => {
    for (const event of events) applyEvent(draft, event);
    for (const object of draft.objects) {
      if (object.kind === 'contestant') advanceContestant(draft, object);
      else if (object.kind === 'snowball') advanceSnowball(draft, object);
    }
    draft.removeLeaving();
    return draft.finishSubturn(state.turn + 1);
  });
};
