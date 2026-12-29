import type { CompanionControls, PetNames } from '@volt/interface';
import type { HotelSession } from '@volt/session';
import type { Companions, OwnedCompanion } from '@volt/world';
import { loadPetNames } from './pet-names.ts';

interface CompanionSources {
  readonly companions: Companions;
  readonly session: HotelSession;
  readonly assetUrl: string;
  readonly carry: (companion: OwnedCompanion) => void;
}

export const createCompanionControls = ({
  assetUrl,
  carry,
  companions,
  session,
}: CompanionSources): CompanionControls => {
  let petNames: Promise<PetNames> | undefined;
  return {
    companions,
    commands: session.companions,
    carry,
    loadPetNames: () => {
      petNames ??= loadPetNames(`${assetUrl}/packed/pet-titles.txt`);
      return petNames;
    },
  };
};
