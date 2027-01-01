import type { Closet, Player, SavedFigure } from '@volt/world';
import type { Painters } from './painters.ts';

interface PreviewedFigure {
  readonly figure: string;
  readonly effectNumber: number;
  readonly direction: number;
}

export interface FigurePreview {
  readonly show: (previewed: PreviewedFigure) => void;
  readonly close: () => void;
}

export interface FigurePainter {
  readonly loadGarmentImage: (garment: string) => Promise<ImageData | undefined>;
  readonly loadFigureImage: Painters['loadFigureImage'];
  readonly openPreview: (stage: HTMLElement, zoom: number) => Promise<FigurePreview>;
  readonly releaseOldArt: () => void;
}

export interface FigureControls {
  readonly closet: Closet;
  readonly hasOnlyClothes?: boolean;
  readonly player: Player;
  readonly commands: {
    readonly wear: (figure: SavedFigure) => void;
    readonly requestSaved: () => void;
    readonly requestPopular: () => void;
    readonly save: (slot: number, figure: SavedFigure) => void;
  };
  readonly loadFigureRules: () => Promise<string>;
  readonly openPainter: () => FigurePainter;
}
