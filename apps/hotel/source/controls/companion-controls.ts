import type { CompanionControls } from '@volt/interface';
import type { HotelSession } from '@volt/session';
import type { Breeding, Companions } from '@volt/world';
import type { HotelSettings } from '../hotel-files/hotel-settings.ts';
import type { HotelTexts } from '../hotel-files/hotel-texts.ts';
import { keepLoaded, keepText } from '../hotel-files/keep-loaded.ts';
import type { ArtSources, RoomArt } from '../room-view/room-art.ts';
import type { RoomStage } from './room-stage.ts';

interface CompanionSources {
  readonly art: Pick<RoomArt, 'loadPetArt'>;
  readonly artSources: Pick<ArtSources, 'assetUrl' | 'names'>;
  readonly breeding: Breeding;
  readonly companions: Companions;
  readonly session: HotelSession;
  readonly settings: Pick<HotelSettings, 'assetUrl' | 'botHelpUrl'>;
  readonly stage: Pick<RoomStage, 'builder'>;
  readonly texts: HotelTexts;
}

export const createCompanionControls = ({
  art,
  artSources,
  breeding,
  companions,
  session,
  settings,
  stage,
  texts,
}: CompanionSources): CompanionControls => ({
  breeding,
  companions,
  commands: session.panelCommands.companions,
  care: session.panelCommands.petCare,
  ...stage.builder.companionMover,
  botHelpUrl: settings.botHelpUrl,
  loadPetNames: keepText(`${settings.assetUrl}/packed/pet-titles.txt`, async (text) => {
    const { readPetNames } = await import('../hotel-files/pet-names.ts');
    return readPetNames(text, texts.replacer);
  }),
  loadPetGroomer: keepLoaded(async () =>
    (await import('../furniture-facts/furniture-facts.ts')).loadPetGroomer(art, artSources),
  ),
});
