import type { TeamMember } from '@volt/world';
import type { RoomArt } from '../room-art.ts';
import type { ArenaTypes } from './arena-art.ts';
import { dressForTeam } from './contestant-avatar.ts';

const LONGEST_WAIT_MILLISECONDS = 8000;

export interface NeededArt {
  readonly types: ArenaTypes;
  readonly players: readonly TeamMember[];
  readonly backdrop: HTMLImageElement | undefined;
}

export const loadArenaArt = (art: RoomArt, { backdrop, players, types }: NeededArt): Promise<unknown> =>
  Promise.race([
    Promise.allSettled([
      ...types.names.floor.keys().map((typeId) => art.loadFurnitureLook('floor', { typeId, state: '0' })),
      ...players.map(({ figure, team }) => art.loadFigureImage({ figure: dressForTeam(figure, team), kind: 'player' })),
      backdrop?.decode(),
    ]),
    new Promise((resolve) => setTimeout(resolve, LONGEST_WAIT_MILLISECONDS)),
  ]);
