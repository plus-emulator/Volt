import type { FigureControls } from '@volt/interface';
import type { HotelSession } from '@volt/session';
import type { Closet, Player } from '@volt/world';
import { addStylesheet } from './add-stylesheet.ts';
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
  commands: session.figure,
  loadFigureRules: () => {
    addStylesheet(`${artSources.assetUrl}/packed/clothes.css`);
    addStylesheet(`${artSources.assetUrl}/packed/clothes-editor.css`);
    return loadText(`${artSources.assetUrl}/packed/figure-rules.txt`);
  },
  openPainter: () => {
    const art = new RoomArt(artSources);
    return {
      loadGarmentImage: art.loadGarmentImage,
      loadTurnedFigure: art.loadTurnedFigure,
      loadFigureImage: art.loadFigureImage,
      releaseOldArt: () => art.leaveRoom(),
    };
  },
});
