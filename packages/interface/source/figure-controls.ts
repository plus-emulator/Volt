import type { Closet, Player, Room, SavedFigure } from '@volt/world';
import type { EffectControls } from './effect-controls.ts';
import type { LinkControls } from './link-controls.ts';
import type { Painters } from './painters.ts';

export interface FigurePainter {
  readonly loadGarmentImage: (garment: string) => Promise<ImageData | undefined>;
  readonly loadTurnedFigure: Painters['loadTurnedFigure'];
  readonly loadFigureImage: Painters['loadFigureImage'];
  readonly loadEffectWearer: (
    figure: string,
    direction: number,
    effectNumber: number,
  ) => ReturnType<Painters['loadTurnedFigure']>;
  readonly releaseOldArt: () => void;
}

interface FigureEffects {
  readonly controls: EffectControls;
  readonly room: Room;
}

export interface FigureControls {
  readonly closet: Closet;
  readonly hasOnlyClothes?: boolean;
  readonly player: Player;
  readonly commands: {
    readonly wear: (figure: SavedFigure) => void;
    readonly requestSaved: () => void;
    readonly save: (slot: number, figure: SavedFigure) => void;
  };
  readonly effects?: FigureEffects;
  readonly links?: LinkControls;
  readonly loadFigureRules: () => Promise<string>;
  readonly openPainter: () => FigurePainter;
}
