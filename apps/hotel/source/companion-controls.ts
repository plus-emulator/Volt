import type { CompanionControls } from '@volt/interface';
import type { HotelSession } from '@volt/session';
import type { Companions } from '@volt/world';
import { keepText } from './keep-loaded.ts';
import type { RoomStage } from './room-stage.ts';

interface CompanionSources {
  readonly companions: Companions;
  readonly session: HotelSession;
  readonly assetUrl: string;
  readonly stage: Pick<RoomStage, 'companionMover' | 'links'>;
}

const FOOD_SHOP_LINK = 'catalog/open/pet_accessories';

export const createCompanionControls = ({
  assetUrl,
  companions,
  session,
  stage,
}: CompanionSources): CompanionControls => ({
  companions,
  commands: session.panelCommands.companions,
  care: session.panelCommands.petCare,
  ...stage.companionMover,
  openFoodShop: () => stage.links.follow(FOOD_SHOP_LINK),
  loadPetNames: keepText(`${assetUrl}/packed/pet-titles.txt`, async (text) => {
    const { readPetNames } = await import('./pet-names.ts');
    return readPetNames(text);
  }),
});
