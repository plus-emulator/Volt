import type { FigureControls } from '@volt/interface';
import type { HotelSession } from '@volt/session';
import type { Closet, Player } from '@volt/world';
import { keepText } from '../hotel-files/keep-loaded.ts';
import { createFigureImageLoader } from '../previews/interface-painters.ts';
import { type ArtSources, RoomArt } from '../room-view/room-art.ts';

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
  loadFigureRules: keepText(`${artSources.assetUrl}/packed/figure-rules.txt`, (rules) => rules),
  openPainter: () => {
    const art = new RoomArt(artSources);
    return {
      loadFigureImage: createFigureImageLoader(art),
      loadGarmentImage: async (garment) => (await import('../previews/painting.ts')).loadGarmentImage(art, garment),
      openPreview: async (stage, zoom) =>
        (await import('../previews/figure-preview.ts')).openFigurePreview(stage, zoom, new RoomArt(artSources)),
      releaseOldArt: () => art.leaveRoom(),
    };
  },
});
