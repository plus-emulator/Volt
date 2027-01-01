import type { Habbicons } from '@volt/world';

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
  readonly commands: HabbiconCommands;
  readonly loadTitles: () => Promise<ReadonlyMap<string, string>>;
  readonly openCollection: () => void;
}
