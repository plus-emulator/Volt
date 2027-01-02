import type { ChatField, Contributions, FigureControls, HotelControls, PreferenceControls } from '@volt/interface';
import type { HotelSession, HotelWorld } from '@volt/session';
import { addStylesheet } from '../hotel-files/add-stylesheet.ts';
import { createBadgeControls } from './badge-controls.ts';
import { createCameraControls } from './camera-controls.ts';
import { createCampaignControls } from './campaign-controls.ts';
import { createCommandReader } from '../chat-commands/chat-commands.ts';
import { createCompanionControls } from './companion-controls.ts';
import { createEffectControls } from './effect-controls.ts';
import { createGroupControls } from './group-controls.ts';
import { createHotelNewsControls } from './hotel-news-controls.ts';
import type { HotelArt } from '../hotel-art.ts';
import type { HotelParts } from '../hotel-files/hotel-parts.ts';
import type { HotelSettings } from '../hotel-files/hotel-settings.ts';
import type { HotelTexts } from '../hotel-files/hotel-texts.ts';
import { createInterfacePainters } from '../previews/interface-painters.ts';
import { loadHabboPage } from '../hotel-files/load-habbo-page.ts';
import { locateMessageImage } from '../hotel-files/locate-message-image.ts';
import { createNavigatorControls } from './navigator-controls.ts';
import { createNewcomerControls } from './newcomer-controls.ts';
import { createPreferenceControls } from './preference-controls.ts';
import { createProgressControls } from './progress-controls.ts';
import type { RoomStage } from './room-stage.ts';
import { createShopControls } from './shop-controls.ts';
import { createSnowstormControls } from './snowstorm-controls.ts';
import { createWiredToolControls } from './wired-tool-controls.ts';

export interface ControlSources
  extends HotelArt,
    Pick<PreferenceControls, 'arrowWalking' | 'theme'>,
    Pick<HotelControls, 'updates'> {
  readonly world: HotelWorld;
  readonly session: HotelSession;
  readonly settings: HotelSettings;
  readonly hotelParts: HotelParts;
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
  { loadPetGroomer }: HotelControls['companions'],
): Pick<
  HotelControls,
  'announcements' | 'habboPages' | 'loadPanelArt' | 'loadPanelCommands' | 'loadWindowTexts' | 'painters'
> => ({
  announcements: {
    announcements: world.announcements,
    commands: session.announcements,
    rewardWindows: stage.rewardWindows,
    locateMessageImage: (message) => locateMessageImage(message, settings.imageUrl),
    loadMessageTexts: texts.loadMessageTexts,
    loadCarriedItemTitles: texts.loadCarriedItemTitles,
  },
  habboPages: {
    loadPage: async (path) => (settings.habboPagesUrl ? loadHabboPage(settings.habboPagesUrl, path) : undefined),
  },
  loadPanelCommands: session.loadPanelCommands,
  loadPanelArt: (name) => addStylesheet(`${settings.assetUrl}/packed/${name}.css`),
  loadWindowTexts: texts.loadWindowTexts,
  painters: createInterfacePainters({ art, artSources }, loadPetGroomer),
});

const createSafetyControls = ({ session, settings, stage, texts, world }: ControlSources): HotelControls['safety'] => ({
  faqUrl: settings.faqUrl,
  reports: world.reports,
  ownSanctions: world.ownSanctions,
  hiddenWords: world.hiddenWords,
  reportWindow: stage.reportWindow,
  blockList: world.blockList,
  chatHistory: world.chatHistory,
  quizzes: world.quizzes,
  commands: session.panelCommands.safety,
  loadLicenses: async () => (await import('../hotel-files/load-licenses.ts')).loadLicenses(),
  loadQuizTexts: texts.loadQuizTexts,
  loadTopicTexts: texts.loadTopicTexts,
});

const createGuideControls = ({ session, stage, world }: ControlSources): HotelControls['guides'] => ({
  helpDesk: world.helpDesk,
  commands: session.panelCommands.help,
  reviews: session.panelCommands.chatReview,
  windows: stage.guideWindows,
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
  | 'rentals'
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
  rentals: { rentals: world.rentals, commands: session.panelCommands.rentals },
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

const createOwnershipControls = ({ session, settings, world }: ControlSources): HotelControls['ownership'] => ({
  ownership: world.ownership,
  raidProtection: world.raidProtection,
  commands: session.panelCommands.ownership,
  floorTilesUrl: `${settings.assetUrl}/packed/floor-tiles.png`,
});

const createConnectionControls = ({
  connection,
  session,
  settings,
  waitingLines,
}: ControlSources): Pick<HotelControls, 'connection' | 'logOut' | 'logoutUrl' | 'waitingLines'> => ({
  connection,
  logOut: () => void import('./log-out.ts').then(({ logOut }) => logOut(session, settings)),
  logoutUrl: settings.logoutUrl,
  waitingLines,
});

const createArrivalControls = ({
  session,
  world,
}: ControlSources): Pick<HotelControls, 'firstVisit' | 'newThings'> => ({
  firstVisit: { firstVisit: world.firstVisit, commands: session.panelCommands.firstVisit },
  newThings: { newThings: world.newThings, commands: session.panelCommands.newThings },
});

const createHabbiconControls = ({ session, texts, world }: ControlSources): HotelControls['habbicons'] => ({
  habbicons: world.habbicons,
  commands: session.panelCommands.habbicons,
  loadTitles: texts.loadHabbiconTitles,
});

export const createHotelControls = (sources: ControlSources): HotelControls => {
  const { art, artSources, figure, session, settings, stage, texts, world } = sources;
  const companions = createCompanionControls({ ...world, art, artSources, session, settings, stage, texts });
  const badges = createBadgeControls({ badges: world.badges, session, texts, ...artSources });
  return {
    ...createHotelFileControls(sources, companions),
    ...createConnectionControls(sources),
    askForRespects: () => void import('./ask-for-respects.ts').then(({ askForRespects }) => askForRespects(sources)),
    badges,
    camera: createCameraControls(sources),
    campaigns: createCampaignControls(sources),
    chatField: sources.chatField,
    companions,
    contributions: sources.contributions,
    effects: createEffectControls(sources),
    figure,
    firstRoomTexts: sources.firstRoomTexts,
    ...createArrivalControls(sources),
    friends: createFriendsControls(sources),
    groups: createGroupControls({ ...sources, ...world, ...settings, ...artSources }),
    habbicons: createHabbiconControls(sources),
    guides: createGuideControls(sources),
    links: stage.links,
    locateImage: sources.locateImage,
    music: sources.music,
    navigator: createNavigatorControls({ ...sources, ...world, ...stage }),
    newcomer: createNewcomerControls(sources),
    hotelNews: createHotelNewsControls(sources),
    ownership: createOwnershipControls(sources),
    openHelpPage: settings.habboPagesUrl ? (page) => stage.links.follow(`habbopages/${page}`) : undefined,
    openPanel: stage.openPanel,
    panelRequest: stage.panelRequest,
    player: world.player,
    preferences: createPreferenceControls(sources),
    profile: { profile: world.profile, commands: session.profile },
    ...createRoomControls(sources),
    safety: createSafetyControls(sources),
    progress: createProgressControls(sources, badges),
    purse: world.purse,
    readChatCommand: createCommandReader(sources),
    ...createShopControls(sources),
    snowstorm: createSnowstormControls(sources),
    ...createStaffControls(sources),
    trade: { trade: world.trade, commands: session.panelCommands.trade },
    updates: sources.updates,
    ...createWiredToolControls(sources),
  };
};
