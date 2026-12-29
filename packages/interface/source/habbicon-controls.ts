import type { Catalogue, Habbicons, Purse } from '@volt/world';
import type { NewThingsControls } from './new-things-controls.ts';

interface HabbiconCommands {
  readonly request: () => void;
  readonly buy: (habbiconId: number) => void;
  readonly buySet: (setId: number) => void;
  readonly claim: (habbiconId: number) => void;
  readonly changeFavourite: (habbiconId: number, isFavourite: boolean) => void;
  readonly use: (habbiconId: number) => void;
}

export interface HabbiconControls {
  readonly habbicons: Habbicons;
  readonly catalogue: Catalogue;
  readonly purse: Purse;
  readonly newThings: NewThingsControls;
  readonly commands: HabbiconCommands;
  readonly loadImage: (habbiconId: number) => Promise<ImageData | undefined>;
  readonly loadTitles: () => Promise<ReadonlyMap<string, string>>;
  readonly locateImage: (path: string) => string;
  readonly openCollection: () => void;
}
