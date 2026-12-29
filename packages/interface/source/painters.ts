import type { Avatar } from '@volt/world';
import { createContext } from 'solid-js';

export interface Portrait {
  readonly face: ImageData;
  readonly shirtColor: string;
}

type Likeness = Pick<Avatar, 'figure' | 'kind'>;

export interface Painters {
  readonly loadPortrait: (speaker: Likeness) => Promise<Portrait | undefined>;
  readonly loadFigureImage: (avatar: Likeness) => Promise<ImageData | undefined>;
  readonly loadBadgeImage: (code: string) => Promise<ImageData>;
  readonly loadHabbiconImage: (habbiconId: number) => Promise<ImageData | undefined>;
}

export const PainterProvider = createContext<Painters>();
