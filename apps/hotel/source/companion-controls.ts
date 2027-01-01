import type { CompanionControls } from '@volt/interface';
import type { HotelSession } from '@volt/session';
import type { Breeding, Companions } from '@volt/world';
import type { HotelSettings } from './hotel-settings.ts';
import { keepLoaded, keepText } from './keep-loaded.ts';
import type { ArtSources, RoomArt } from './room-art.ts';
import type { RoomStage } from './room-stage.ts';

interface CompanionSources {
  readonly art: Pick<RoomArt, 'loadPetArt'>;
  readonly artSources: Pick<ArtSources, 'assetUrl' | 'names'>;
  readonly breeding: Breeding;
  readonly companions: Companions;
  readonly session: HotelSession;
  readonly settings: Pick<HotelSettings, 'assetUrl' | 'botHelpUrl' | 'habboPagesUrl'>;
  readonly stage: Pick<RoomStage, 'builder' | 'links'>;
}

const FOOD_SHOP_LINK = 'catalog/open/pet_accessories';
const TRAINING_HELP_LINK = 'habbopages/help/pets/training';

export const createCompanionControls = ({
  art,
  artSources,
  breeding,
  companions,
  session,
  settings,
  stage,
}: CompanionSources): CompanionControls => ({
  breeding,
  companions,
  commands: session.panelCommands.companions,
  care: session.panelCommands.petCare,
  ...stage.builder.companionMover,
  openFoodShop: () => stage.links.follow(FOOD_SHOP_LINK),
  botHelpUrl: settings.botHelpUrl,
  openTrainingHelp: settings.habboPagesUrl ? () => stage.links.follow(TRAINING_HELP_LINK) : undefined,
  loadPetNames: keepText(`${settings.assetUrl}/packed/pet-titles.txt`, async (text) => {
    const { readPetNames } = await import('./pet-names.ts');
    return readPetNames(text);
  }),
  loadPetGroomer: keepLoaded(async () => (await import('./load-pet-groomer.ts')).loadPetGroomer(art, artSources)),
});
