import type { CompanionControls, PetNames } from '@volt/interface';
import type { HotelSession } from '@volt/session';
import type { Companions } from '@volt/world';
import { loadPetNames } from './pet-names.ts';
import type { RoomStage } from './room-stage.ts';

interface CompanionSources {
  readonly companions: Companions;
  readonly session: HotelSession;
  readonly assetUrl: string;
  readonly stage: Pick<RoomStage, 'companionMover' | 'followLink'>;
}

const FOOD_SHOP_LINK = 'catalog/open/pet_accessories';

export const createCompanionControls = ({
  assetUrl,
  companions,
  session,
  stage,
}: CompanionSources): CompanionControls => {
  let petNames: Promise<PetNames> | undefined;
  return {
    companions,
    commands: session.companions,
    ...stage.companionMover,
    openFoodShop: () => stage.followLink(FOOD_SHOP_LINK),
    loadPetNames: () => {
      petNames ??= loadPetNames(`${assetUrl}/packed/pet-titles.txt`);
      return petNames;
    },
  };
};
