import type { DragonAdoption, DragonColor } from '@volt/world';

export interface DragonAdoptionControls {
  readonly adoption: DragonAdoption;
  readonly commands: {
    readonly check: () => void;
    readonly adopt: (color: DragonColor) => void;
  };
}
