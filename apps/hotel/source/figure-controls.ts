import type { FigureControls } from '@volt/interface';
import type { HotelSession } from '@volt/session';
import type { Closet, Player } from '@volt/world';
import { type ArtSources, RoomArt } from './room-art.ts';

interface FigureSources {
  readonly closet: Closet;
  readonly player: Player;
  readonly session: HotelSession;
  readonly artSources: ArtSources;
}

export const createFigureControls = ({ artSources, closet, player, session }: FigureSources): FigureControls => ({
  closet,
  player,
  commands: session.figure,
  loadFigureRules: async () => (await fetch(`${artSources.assetUrl}/packed/figure-rules.txt`)).text(),
  openPainter: () => {
    const art = new RoomArt(artSources);
    return {
      loadGarmentImage: art.loadGarmentImage,
      loadTurnedFigure: art.loadTurnedFigure,
      loadFigureImage: ({ figure }) => art.loadFigureImage(figure),
      releaseOldArt: () => art.leaveRoom(),
    };
  },
});
