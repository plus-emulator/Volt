import type { TeamMember } from '@volt/world';
import type { RoomArt } from '../room-view/room-art.ts';
import type { ArenaTypes } from './arena-art.ts';
import { dressForTeam } from './dress-for-team.ts';

const LONGEST_WAIT_MILLISECONDS = 8000;

export interface NeededArt {
  readonly types: ArenaTypes;
  readonly players: readonly TeamMember[];
  readonly scenery: HTMLImageElement | undefined;
}

export const loadArenaArt = (art: RoomArt, { scenery, players, types }: NeededArt): Promise<unknown> =>
  Promise.race([
    Promise.allSettled([
      ...types.names.floor.keys().map((typeId) => art.loadFurnitureLook('floor', { typeId, state: '0' })),
      ...players.map(({ figure, team }) => art.loadPlainFigure(dressForTeam(figure, team))),
      scenery?.decode(),
    ]),
    new Promise((resolve) => setTimeout(resolve, LONGEST_WAIT_MILLISECONDS)),
  ]);
