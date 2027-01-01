import type { Avatar, OwnedFurniture } from '@volt/world';
import { createContext } from 'solid-js';

export interface Portrait {
  readonly face: ImageData;
  readonly shirtColor: string;
}

export interface TurnedFigure {
  readonly picture: ImageData;
  readonly x: number;
  readonly y: number;
}

interface BreedColors {
  readonly first: string;
  readonly second: string;
}

type Likeness = Pick<Avatar, 'figure' | 'kind'> & { readonly petPosture?: string | undefined };

export type TintedFurniture = Pick<OwnedFurniture, 'groupLook' | 'kind' | 'state' | 'typeId'>;

export type BotView = 'head' | 'whole' | 'waving';

export interface Painters {
  readonly loadPortrait: (speaker: Likeness) => Promise<Portrait | undefined>;
  readonly loadCompanionHead: (companion: Likeness) => Promise<ImageData | undefined>;
  readonly loadBotImage: (figure: string, view: BotView) => Promise<ImageData | undefined>;
  readonly loadTintedIcon: (furniture: TintedFurniture) => Promise<ImageData | undefined>;
  readonly loadFigureImage: (avatar: Likeness, direction?: number) => Promise<ImageData | undefined>;
  readonly loadTurnedFigure: (figure: string, direction: number) => Promise<TurnedFigure | undefined>;
  readonly loadBreedColors: (typeId: number) => Promise<ReadonlyMap<number, BreedColors>>;
  readonly loadTreatedHorse: (treatmentTypeId: number | undefined) => Promise<ImageData | undefined>;
  readonly loadBadgeImage: (code: string) => Promise<ImageData>;
  readonly loadHabbiconImage: (habbiconId: number) => Promise<ImageData | undefined>;
  readonly loadRightFacingHabbicon: (habbiconId: number) => Promise<ImageData | undefined>;
  readonly loadHabbiconSetImage: (setId: number) => Promise<ImageData | undefined>;
}

export const PainterProvider = createContext<Painters>();
