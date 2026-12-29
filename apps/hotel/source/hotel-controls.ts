import type { ChatField, Contributions, FigureControls, FurnitureDescriber, HotelControls } from '@volt/interface';
import type { HotelSession, HotelWorld } from '@volt/session';
import { addStylesheet } from './add-stylesheet.ts';
import { createArrowWalking } from './arrow-walking.ts';
import { createBadgeControls } from './badge-controls.ts';
import { createCameraControls } from './camera-controls.ts';
import { createCommandReader } from './chat-commands.ts';
import { createCompanionControls } from './companion-controls.ts';
import { createEffectControls } from './effect-controls.ts';
import { createGroupControls } from './group-controls.ts';
import { createHabbiconControls } from './habbicon-controls.ts';
import { createHotelNewsControls } from './hotel-news-controls.ts';
import type { HotelSettings } from './hotel-settings.ts';
import { loadHabboPage } from './load-habbo-page.ts';
import { loadMessageTexts } from './message-texts.ts';
import { createNavigatorControls } from './navigator-controls.ts';
import { createPreferenceControls } from './preference-controls.ts';
import { createProgressControls } from './progress-controls.ts';
import type { ArtSources } from './room-art.ts';
import type { RoomStage } from './room-stage.ts';
import { createShopControls } from './shop-controls.ts';
import { createSnowstormControls } from './snowstorm-controls.ts';
import { createWiredToolControls } from './wired-tool-controls.ts';

export interface ControlSources {
  readonly world: HotelWorld;
  readonly session: HotelSession;
  readonly settings: HotelSettings;
  readonly artSources: ArtSources;
  readonly chatField: ChatField;
  readonly contributions: Contributions;
  readonly figure: FigureControls;
  readonly stage: RoomStage;
  readonly connection: HotelControls['connection'];
  readonly loadDescriber: () => Promise<FurnitureDescriber>;
}

const createHotelTextControls = ({
  settings,
  stage,
  world,
}: ControlSources): Pick<HotelControls, 'announcements' | 'habboPages'> => ({
  announcements: {
    announcements: world.announcements,
    links: stage.links,
    loadMessageTexts: () => loadMessageTexts(`${settings.assetUrl}/packed/message-texts.txt`),
    loadCarriedItemTitles: () => loadMessageTexts(`${settings.assetUrl}/packed/carried-item-titles.txt`),
  },
  habboPages: {
    links: stage.links,
    loadPage: async (path) => (settings.habboPagesUrl ? loadHabboPage(settings.habboPagesUrl, path) : undefined),
  },
});

const createSafetyControls = ({
  contributions,
  session,
  settings,
  world,
}: ControlSources): HotelControls['safety'] => ({
  buttons: contributions.buttons.pastSpeech,
  reports: world.reports,
  blockList: world.blockList,
  chatHistory: world.chatHistory,
  quizzes: world.quizzes,
  commands: session.safety,
  loadQuizTexts: () => loadMessageTexts(`${settings.assetUrl}/packed/quiz-texts.txt`),
  loadTopicTexts: () => loadMessageTexts(`${settings.assetUrl}/packed/report-topics.txt`),
  loadArt: () => addStylesheet(`${settings.assetUrl}/packed/help.css`),
});

const createProfileControls = ({ session, stage, world }: ControlSources): HotelControls['profile'] => ({
  profile: world.profile,
  open: session.profile.open,
  changeLooks: () => stage.openPanel('figure'),
  changeBadges: () => stage.openPanel('inventory', 'badge'),
  requestRelationships: session.profile.requestRelationships,
});

const createOpinionControls = ({ session, world }: ControlSources): Pick<HotelControls, 'polls' | 'reputation'> => ({
  polls: { roomPolls: world.roomPolls, commands: session.polls },
  reputation: { reputation: world.roomReputation, commands: session.reputation },
});

const createAvatarControls = ({
  session,
  settings,
}: ControlSources): Pick<HotelControls, 'avatar' | 'loadSignArt'> => ({
  avatar: session.avatar,
  loadSignArt: () => addStylesheet(`${settings.assetUrl}/packed/signs.css`),
});

const createChatControls = (sources: ControlSources): Pick<HotelControls, 'chatField' | 'readChatCommand'> => ({
  chatField: sources.chatField,
  readChatCommand: createCommandReader(sources),
});

const createConnectionControls = ({
  connection,
  settings,
}: ControlSources): Pick<HotelControls, 'connection' | 'logoutUrl'> => ({ connection, logoutUrl: settings.logoutUrl });

const createFloorPreviewOpener =
  ({ artSources, world }: ControlSources): HotelControls['openFloorPreview'] =>
  async (container) => {
    const { openFloorPreview } = await import('./floor-preview.ts');
    return openFloorPreview(container, { artSources, room: world.room });
  };

export const createHotelControls = (sources: ControlSources): HotelControls => {
  const { artSources, figure, session, settings, stage, world } = sources;
  const { assetUrl } = settings;
  const companions = createCompanionControls({ ...world, session, assetUrl, stage });
  const groups = createGroupControls({ ...world, session, badgeComposer: artSources.badgeComposer });
  const badges = createBadgeControls({ badges: world.badges, session, ...artSources });
  const shopControls = createShopControls(sources, { badges, groups, loadPetNames: companions.loadPetNames });
  const preferences = createPreferenceControls(session, settings, createArrowWalking(sources));
  const profile = createProfileControls(sources);
  return {
    ...createHotelTextControls(sources),
    ...createAvatarControls(sources),
    badges,
    building: stage.building,
    camera: createCameraControls(sources, shopControls.shop),
    ...createChatControls(sources),
    companions,
    ...createConnectionControls(sources),
    contents: stage.contents,
    contributions: sources.contributions,
    effects: createEffectControls(sources),
    figure,
    friends: session.friends,
    groups,
    habbicons: createHabbiconControls(sources, shopControls.shop.locateImage),
    moderation: session.moderation,
    music: session.music,
    navigation: createNavigatorControls({ ...sources, ...world, ...stage, groups }),
    newThings: { newThings: world.newThings, markSeen: session.belongings.newThings.markSeen },
    news: createHotelNewsControls(sources, shopControls.shop.locateImage),
    openFloorPreview: createFloorPreviewOpener(sources),
    ownership: session.ownership,
    panelRequest: stage.panelRequest,
    picking: stage.picking,
    player: world.player,
    preferences,
    ...createOpinionControls(sources),
    profile,
    room: world.room,
    safety: createSafetyControls(sources),
    selection: stage.selection,
    progress: createProgressControls(sources, { badges, shop: shopControls.shop }),
    ...shopControls,
    snowstorm: createSnowstormControls(sources, { groups, profile, shop: shopControls.shop }),
    staff: { desk: world.staffDesk, commands: session.staff },
    trade: { trade: world.trade, commands: session.trade },
    view: stage.view,
    ...createWiredToolControls(sources, preferences),
  };
};
