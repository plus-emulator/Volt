import type { Rentals, RentQuestion } from '@volt/world';

interface RentalCommands {
  readonly rentSpace: (furnitureId: number) => void;
  readonly endSpaceRent: (furnitureId: number) => void;
  readonly ask: (question: RentQuestion) => void;
  readonly dismiss: () => void;
  readonly accept: (question: RentQuestion) => void;
}

export interface RentalControls {
  readonly rentals: Rentals;
  readonly commands: RentalCommands;
}
