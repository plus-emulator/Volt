import type { Closet, Player, SavedFigure } from '@volt/world';
import type { LinkControls } from './link-controls.ts';
import type { Painters } from './painters.ts';

export interface FigurePainter {
  readonly loadGarmentImage: (garment: string) => Promise<ImageData | undefined>;
  readonly loadTurnedFigure: Painters['loadTurnedFigure'];
  readonly loadFigureImage: Painters['loadFigureImage'];
  readonly releaseOldArt: () => void;
}

export interface FigureControls {
  readonly closet: Closet;
  readonly hasFixedGender?: boolean;
  readonly player: Player;
  readonly commands: {
    readonly wear: (figure: SavedFigure) => void;
    readonly requestSaved: () => void;
    readonly save: (slot: number, figure: SavedFigure) => void;
  };
  readonly links?: LinkControls;
  readonly loadFigureRules: () => Promise<string>;
  readonly openPainter: () => FigurePainter;
}
