import type { ChatField, Contributions, FurnitureDescriber, HotelControls } from '@volt/interface';
import type { HotelSession, HotelWorld } from '@volt/session';
import { createBadgeControls } from './badge-controls.ts';
import { createCatalogueControls } from './catalogue-controls.ts';
import { createCompanionControls } from './companion-controls.ts';
import { createFigureControls } from './figure-controls.ts';
import type { HotelSettings } from './hotel-settings.ts';
import { loadMessageTexts } from './message-texts.ts';
import { createNavigatorControls } from './navigator-controls.ts';
import type { ArtSources } from './room-art.ts';
import type { RoomStage } from './room-stage.ts';
import { createWarehouseControls } from './warehouse-controls.ts';

interface ControlSources {
  readonly world: HotelWorld;
  readonly session: HotelSession;
  readonly settings: HotelSettings;
  readonly artSources: ArtSources;
  readonly chatField: ChatField;
  readonly contributions: Contributions;
  readonly stage: RoomStage;
  readonly connection: HotelControls['connection'];
  readonly loadDescriber: () => Promise<FurnitureDescriber>;
}

export const createHotelControls = (sources: ControlSources): HotelControls => {
  const { artSources, connection, loadDescriber, session, settings, stage, world } = sources;
  const { assetUrl, imageUrl } = settings;
  const companions = createCompanionControls({ ...world, session, assetUrl, carry: stage.carryCompanion });
  const { loadPetNames } = companions;
  const shop = createCatalogueControls({
    ...world,
    session,
    artSources,
    imageUrl,
    loadDescriber,
    loadPetNames,
    view: stage.view,
  });
  return {
    announcements: {
      announcements: world.announcements,
      loadMessageTexts: () => loadMessageTexts(`${assetUrl}/packed/message-texts.txt`),
    },
    avatar: session.avatar,
    badges: createBadgeControls({ badges: world.badges, session, assetUrl, imageUrl }),
    building: stage.building,
    chatField: sources.chatField,
    companions,
    connection,
    contents: stage.contents,
    contributions: sources.contributions,
    figure: createFigureControls({ ...world, session, artSources }),
    friends: session.friends,
    moderation: session.moderation,
    navigation: createNavigatorControls({ ...world, session, imageUrl }),
    ownership: session.ownership,
    picking: stage.picking,
    player: world.player,
    profile: { profile: world.profile, open: session.profile.open },
    room: world.room,
    selection: stage.selection,
    shop,
    trade: { trade: world.trade, commands: session.trade },
    view: stage.view,
    warehouse: createWarehouseControls({
      shop,
      session,
      warehouse: world.warehouse,
      carryFromWarehouse: stage.carryFromWarehouse,
      questions: sources.contributions.questions,
    }),
  };
};
