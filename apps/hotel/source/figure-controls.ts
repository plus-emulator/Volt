import type { FigureControls } from '@volt/interface';
import type { HotelSession } from '@volt/session';
import type { Closet, Player } from '@volt/world';
import { loadText } from './load-text.ts';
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
  commands: session.panelCommands.figure,
  loadFigureRules: () => {
    return loadText(`${artSources.assetUrl}/packed/figure-rules.txt`);
  },
  openPainter: () => {
    const art = new RoomArt(artSources);
    return {
      loadGarmentImage: art.loadGarmentImage,
      loadFigureImage: art.loadFigureImage,
      openPreview: async (stage, zoom) =>
        (await import('./figure-preview.ts')).openFigurePreview(stage, zoom, new RoomArt(artSources)),
      releaseOldArt: () => art.leaveRoom(),
    };
  },
});
