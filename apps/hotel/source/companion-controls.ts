import type { CompanionControls, PetNames } from '@volt/interface';
import type { HotelSession } from '@volt/session';
import type { Avatar, Companions, OwnedCompanion } from '@volt/world';
import { loadPetNames } from './pet-names.ts';

interface CompanionSources {
  readonly companions: Companions;
  readonly session: HotelSession;
  readonly assetUrl: string;
  readonly carry: (companion: OwnedCompanion) => void;
  readonly move: (companion: Avatar) => void;
  readonly turn: (companion: Avatar) => void;
}

export const createCompanionControls = ({
  assetUrl,
  carry,
  companions,
  move,
  session,
  turn,
}: CompanionSources): CompanionControls => {
  let petNames: Promise<PetNames> | undefined;
  return {
    companions,
    commands: session.companions,
    carry,
    move,
    turn,
    loadPetNames: () => {
      petNames ??= loadPetNames(`${assetUrl}/packed/pet-titles.txt`);
      return petNames;
    },
  };
};
