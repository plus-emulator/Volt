import type { DragonAdoption, DragonColor } from '@volt/world';

export interface DragonPreview {
  readonly close: () => void;
}

export interface DragonAdoptionControls {
  readonly adoption: DragonAdoption;
  readonly commands: {
    readonly check: () => void;
    readonly adopt: (color: DragonColor) => void;
  };
  readonly openPreview: (stage: HTMLElement, packages: readonly HTMLElement[]) => Promise<DragonPreview>;
}
