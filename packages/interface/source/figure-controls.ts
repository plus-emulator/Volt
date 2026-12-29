import type { Closet, Player, SavedFigure } from '@volt/world';
import type { RoomView } from './room-view.ts';

export interface TurnedFigure {
  readonly picture: ImageData;
  readonly x: number;
  readonly y: number;
}

export interface FigurePainter {
  readonly loadGarmentImage: (garment: string) => Promise<ImageData | undefined>;
  readonly loadTurnedFigure: (figure: string, direction: number) => Promise<TurnedFigure | undefined>;
  readonly loadFigureImage: RoomView['loadFigureImage'];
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
  readonly loadFigureRules: () => Promise<string>;
  readonly openPainter: () => FigurePainter;
}
