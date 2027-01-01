import type { ChatField, Contributions, FigureControls, HotelControls, PreferenceControls } from '@volt/interface';
import type { HotelSession, HotelWorld } from '@volt/session';
import { addStylesheet } from './add-stylesheet.ts';
import { createBadgeControls } from './badge-controls.ts';
import { createCameraControls } from './camera-controls.ts';
import { createCommandReader } from './chat-commands.ts';
import { createCompanionControls } from './companion-controls.ts';
import { createEffectControls } from './effect-controls.ts';
import { createGroupControls } from './group-controls.ts';
import { createHabbiconControls } from './habbicon-controls.ts';
import { createHotelNewsControls } from './hotel-news-controls.ts';
import type { HotelArt } from './hotel-art.ts';
import type { HotelSettings } from './hotel-settings.ts';
import type { HotelTexts } from './hotel-texts.ts';
import { createInterfacePainters } from './interface-painters.ts';
import { loadHabboPage } from './load-habbo-page.ts';
import { locateMessageImage } from './locate-message-image.ts';
import { createNavigatorControls } from './navigator-controls.ts';
import { createPreferenceControls } from './preference-controls.ts';
import { createProgressControls } from './progress-controls.ts';
import type { RoomStage } from './room-stage.ts';
import { createShopControls } from './shop-controls.ts';
import { createSnowstormControls } from './snowstorm-controls.ts';
import { createWiredToolControls } from './wired-tool-controls.ts';

export interface ControlSources extends HotelArt, Pick<PreferenceControls, 'arrowWalking' | 'theme'> {
  readonly world: HotelWorld;
  readonly session: HotelSession;
  readonly settings: HotelSettings;
  readonly chatField: ChatField;
  readonly contributions: Contributions;
  readonly figure: FigureControls;
  readonly music: HotelControls['music'];
  readonly stage: RoomStage;
  readonly texts: HotelTexts;
  readonly connection: HotelControls['connection'];
  readonly firstRoomTexts: HotelControls['firstRoomTexts'];
  readonly waitingLines: HotelControls['waitingLines'];
}

const createHotelFileControls = (
  { art, artSources, session, settings, stage, texts, world }: ControlSources,
  {
    loadPetGroomer,
    loadRewardDescriber,
  }: Pick<HotelControls['companions'], 'loadPetGroomer'> & Pick<HotelControls['progress'], 'loadRewardDescriber'>,
): Pick<
  HotelControls,
  'announcements' | 'habboPages' | 'loadPanelArt' | 'loadPanelCommands' | 'loadWindowTexts' | 'painters'
> => ({
  announcements: {
    announcements: world.announcements,
    commands: session.announcements,
    clicks: { clicks: world.wiredRoom.clicks, commands: session.clicks },
    rewardWindows: stage.rewardWindows,
    links: stage.links,
    locateMessageImage: (message) => locateMessageImage(message, settings.imageUrl),
    loadMessageTexts: texts.loadMessageTexts,
    loadRewardDescriber,
    loadCarriedItemTitles: texts.loadCarriedItemTitles,
  },
  habboPages: {
    links: stage.links,
    loadPage: async (path) => (settings.habboPagesUrl ? loadHabboPage(settings.habboPagesUrl, path) : undefined),
  },
  loadPanelCommands: session.loadPanelCommands,
  loadPanelArt: (name) => addStylesheet(`${settings.assetUrl}/packed/${name}.css`),
  loadWindowTexts: texts.loadWindowTexts,
  painters: createInterfacePainters({ art, artSources }, loadPetGroomer),
});

const createSafetyControls = ({
  contributions,
  locateImage,
  session,
  settings,
  stage,
  texts,
  world,
}: ControlSources): HotelControls['safety'] => ({
  buttons: contributions.buttons.pastSpeech,
  faqUrl: settings.faqUrl,
  reports: world.reports,
  reportWindow: stage.reportWindow,
  blockList: world.blockList,
  chatHistory: world.chatHistory,
  quizzes: world.quizzes,
  commands: session.panelCommands.safety,
  openHelp: () => stage.openPanel('safety'),
  locateImage,
  loadLicenses: async () => (await import('./load-licenses.ts')).loadLicenses(),
  loadQuizTexts: texts.loadQuizTexts,
  loadTopicTexts: texts.loadTopicTexts,
});

const createProfileControls = ({ session, stage, world }: ControlSources): HotelControls['profile'] => ({
  profile: world.profile,
  open: session.profile.open,
  close: session.profile.close,
  changeFigure: () => stage.openPanel('figure'),
  changeBadges: () => stage.openPanel('inventory', 'badge'),
  requestRelationships: session.profile.requestRelationships,
});

const createFriendsControls = ({ session, stage, world }: ControlSources): HotelControls['friends'] => ({
  friends: world.friends,
  conversations: world.conversations,
  commands: session.friends,
  conversationWindow: stage.conversationWindow,
});

const createRoomControls = ({
  session,
  stage,
  world,
}: ControlSources): Pick<
  HotelControls,
  | 'avatar'
  | 'building'
  | 'clickAvatar'
  | 'contents'
  | 'picking'
  | 'polls'
  | 'reputation'
  | 'room'
  | 'selection'
  | 'view'
> => ({
  avatar: session.avatar,
  building: stage.building,
  clickAvatar: stage.clickAvatar,
  contents: stage.contents,
  picking: stage.picking,
  polls: { roomPolls: world.roomPolls, commands: session.panelCommands.polls },
  reputation: { reputation: world.roomReputation, commands: session.reputation },
  room: world.room,
  selection: stage.selection,
  view: stage.view,
});

const createStaffControls = ({
  session,
  stage,
  world,
}: ControlSources): Pick<HotelControls, 'moderation' | 'staff'> => ({
  moderation: session.panelCommands.moderation,
  staff: { desk: world.staffDesk, ...stage.staff },
});

const createChatControls = (
  sources: ControlSources,
): Pick<HotelControls, 'chatField' | 'openChatHelp' | 'readChatCommand'> => ({
  chatField: sources.chatField,
  openChatHelp: sources.settings.habboPagesUrl
    ? () => sources.stage.links.follow('habbopages/chat/commands')
    : undefined,
  readChatCommand: createCommandReader(sources),
});

const createOwnershipControls = ({ session, settings, stage, world }: ControlSources): HotelControls['ownership'] => ({
  ownership: world.ownership,
  commands: session.panelCommands.ownership,
  floorTilesUrl: `${settings.assetUrl}/packed/floor-tiles.png`,
  openFloorHelp: settings.habboPagesUrl ? () => stage.links.follow('habbopages/builders-club/info') : undefined,
});

export const createHotelControls = (sources: ControlSources): HotelControls => {
  const { art, artSources, figure, session, settings, stage, world } = sources;
  const newThings = { newThings: world.newThings, markSeen: session.panelCommands.newThings.markSeen };
  const companions = createCompanionControls({ ...world, art, artSources, session, settings, stage });
  const groups = createGroupControls({ ...sources, ...world, ...settings, ...artSources });
  const badges = createBadgeControls({ badges: world.badges, session, ...artSources });
  const shopControls = createShopControls(sources, { badges, groups, loadPetNames: companions.loadPetNames });
  const preferences = createPreferenceControls(sources);
  const profile = createProfileControls(sources);
  const friends = createFriendsControls(sources);
  const progress = createProgressControls(sources, { badges, newThings });
  return {
    ...createHotelFileControls(sources, { ...companions, ...progress }),
    badges,
    camera: createCameraControls(sources, shopControls.catalogue),
    ...createChatControls(sources),
    companions,
    connection: sources.connection,
    contributions: sources.contributions,
    effects: createEffectControls(sources),
    figure,
    firstRoomTexts: sources.firstRoomTexts,
    friends,
    groups,
    habbicons: createHabbiconControls(sources),
    links: stage.links,
    locateImage: sources.locateImage,
    logOut: () => void import('./log-out.ts').then(({ logOut }) => logOut(session, settings)),
    logoutUrl: settings.logoutUrl,
    music: sources.music,
    navigator: createNavigatorControls({ ...sources, ...world, ...stage, groups }),
    newThings,
    hotelNews: createHotelNewsControls(sources),
    ownership: createOwnershipControls(sources),
    panelRequest: stage.panelRequest,
    player: world.player,
    preferences,
    profile,
    ...createRoomControls(sources),
    safety: createSafetyControls(sources),
    progress,
    purse: world.purse,
    ...shopControls,
    snowstorm: createSnowstormControls(sources),
    ...createStaffControls(sources),
    trade: { trade: world.trade, commands: session.panelCommands.trade },
    waitingLines: sources.waitingLines,
    ...createWiredToolControls(sources, preferences),
  };
};
