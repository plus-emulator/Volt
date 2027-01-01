import type { ChatField, Contributions, FigureControls, FurnitureDescriber, HotelControls } from '@volt/interface';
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
import type { HotelSettings } from './hotel-settings.ts';
import type { FigureDresser } from './load-figure-dresser.ts';
import { loadHabboPage } from './load-habbo-page.ts';
import { locateMessageImage } from './locate-message-image.ts';
import { loadMessageTexts } from './message-texts.ts';
import { createNavigatorControls } from './navigator-controls.ts';
import { paintImage } from './paint-image.ts';
import { createPreferenceControls } from './preference-controls.ts';
import { createProgressControls } from './progress-controls.ts';
import type { ArtSources, RoomArt } from './room-art.ts';
import type { RoomStage } from './room-stage.ts';
import { createShopControls } from './shop-controls.ts';
import { createSnowstormControls } from './snowstorm-controls.ts';
import { createWiredToolControls } from './wired-tool-controls.ts';

export interface ControlSources {
  readonly world: HotelWorld;
  readonly session: HotelSession;
  readonly settings: HotelSettings;
  readonly art: RoomArt;
  readonly artSources: ArtSources;
  readonly chatField: ChatField;
  readonly contributions: Contributions;
  readonly figure: FigureControls;
  readonly stage: RoomStage;
  readonly connection: HotelControls['connection'];
  readonly firstRoomTexts: HotelControls['firstRoomTexts'];
  readonly waitingLines: HotelControls['waitingLines'];
  readonly loadDescriber: () => Promise<FurnitureDescriber>;
  readonly loadDresser: () => Promise<FigureDresser>;
}

const createHabbiconPainters = ({
  openHabbicons,
}: ArtSources): Pick<
  HotelControls['painters'],
  'loadHabbiconImage' | 'loadHabbiconSetImage' | 'loadRightFacingHabbicon'
> => ({
  loadHabbiconImage: async (habbiconId) => {
    const picture = await (await openHabbicons()).loadPicture(habbiconId);
    return picture && paintImage(picture);
  },
  loadRightFacingHabbicon: async (habbiconId) =>
    (await import('./right-facing-habbicon.ts')).loadRightFacingHabbicon(await openHabbicons(), habbiconId),
  loadHabbiconSetImage: async (setId) => {
    const icon = await (await openHabbicons()).loadSetIcon(setId);
    return icon && paintImage(icon);
  },
});

const createHotelFileControls = (
  { art, artSources, session, settings, stage, world }: ControlSources,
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
    links: stage.links,
    locateMessageImage: (message) => locateMessageImage(message, settings.imageUrl),
    loadMessageTexts: () => loadMessageTexts(`${settings.assetUrl}/packed/message-texts.txt`),
    loadRewardDescriber,
    loadCarriedItemTitles: () => loadMessageTexts(`${settings.assetUrl}/packed/carried-item-titles.txt`),
  },
  habboPages: {
    links: stage.links,
    loadPage: async (path) => (settings.habboPagesUrl ? loadHabboPage(settings.habboPagesUrl, path) : undefined),
  },
  loadPanelCommands: session.loadPanelCommands,
  loadPanelArt: (name) => addStylesheet(`${settings.assetUrl}/packed/${name}.css`),
  loadWindowTexts: () => loadMessageTexts(`${settings.assetUrl}/packed/window-texts.txt`),
  painters: {
    loadPortrait: art.loadPortrait,
    loadCompanionHead: async (companion) => (await import('./companion-head.ts')).loadCompanionHead(art, companion),
    loadBotImage: async (figure, view) => (await import('./bot-image.ts')).loadBotImage(art, figure, view),
    loadTintedIcon: async (furniture) => (await import('./tinted-icon.ts')).loadTintedIcon(art, furniture),
    loadFigureImage: art.loadFigureImage,
    loadTurnedFigure: art.loadTurnedFigure,
    loadBreedColors: async (typeId) => (await art.loadPetArt(typeId))?.breedColors ?? new Map(),
    loadTreatedHorse: async (productTypeId) =>
      (await import('./treated-horse.ts')).loadTreatedHorse(art, loadPetGroomer(), productTypeId),
    loadBadgeImage: async (code) => paintImage(await artSources.badgeComposer.compose(code)),
    ...createHabbiconPainters(artSources),
  },
});

const createSafetyControls = ({
  contributions,
  session,
  settings,
  stage,
  world,
}: ControlSources): HotelControls['safety'] => ({
  buttons: contributions.buttons.pastSpeech,
  faqUrl: settings.faqUrl,
  reports: world.reports,
  blockList: world.blockList,
  chatHistory: world.chatHistory,
  quizzes: world.quizzes,
  commands: session.panelCommands.safety,
  openHelp: () => stage.openPanel('safety'),
  locateImage: (path) => `${settings.imageUrl}/${path}`,
  loadLicenses: async () => (await import('./load-licenses.ts')).loadLicenses(),
  loadQuizTexts: () => loadMessageTexts(`${settings.assetUrl}/packed/quiz-texts.txt`),
  loadTopicTexts: () => loadMessageTexts(`${settings.assetUrl}/packed/report-topics.txt`),
});

const createProfileControls = ({ session, stage, world }: ControlSources): HotelControls['profile'] => ({
  profile: world.profile,
  open: session.profile.open,
  changeFigure: () => stage.openPanel('figure'),
  changeBadges: () => stage.openPanel('inventory', 'badge'),
  requestRelationships: session.profile.requestRelationships,
});

const createOpinionControls = ({ session, world }: ControlSources): Pick<HotelControls, 'polls' | 'reputation'> => ({
  polls: { roomPolls: world.roomPolls, commands: session.panelCommands.polls },
  reputation: { reputation: world.roomReputation, commands: session.reputation },
});

const createStaffControls = ({
  session,
  stage,
  world,
}: ControlSources): Pick<HotelControls, 'moderation' | 'staff'> => ({
  moderation: session.panelCommands.moderation,
  staff: { desk: world.staffDesk, ...stage.staff },
});

const createAvatarControls = ({ session, stage }: ControlSources): Pick<HotelControls, 'avatar' | 'clickAvatar'> => ({
  avatar: session.avatar,
  clickAvatar: stage.clickAvatar,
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

const createOwnershipControls = ({ session, settings, stage, world }: ControlSources): HotelControls['ownership'] => ({
  ownership: world.ownership,
  commands: session.panelCommands.ownership,
  floorTilesUrl: `${settings.assetUrl}/packed/floor-tiles.png`,
  openFloorHelp: settings.habboPagesUrl ? () => stage.links.follow('habbopages/builders-club/info') : undefined,
});

export const createHotelControls = (sources: ControlSources): HotelControls => {
  const { art, artSources, figure, session, settings, stage, world } = sources;
  const companions = createCompanionControls({ ...world, art, artSources, session, settings, stage });
  const groups = createGroupControls({ ...world, ...settings, ...artSources, session, stage });
  const badges = createBadgeControls({ badges: world.badges, session, ...artSources });
  const shopControls = createShopControls(sources, { badges, groups, loadPetNames: companions.loadPetNames });
  const preferences = createPreferenceControls(sources);
  const profile = createProfileControls(sources);
  const progress = createProgressControls(sources, { badges, shop: shopControls.shop });
  return {
    ...createHotelFileControls(sources, { ...companions, ...progress }),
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
    firstRoomTexts: sources.firstRoomTexts,
    friends: session.friends,
    groups,
    habbicons: createHabbiconControls(sources, shopControls.shop.locateImage),
    music: session.music,
    navigation: createNavigatorControls({ ...sources, ...world, ...stage, groups }),
    newThings: { newThings: world.newThings, markSeen: session.panelCommands.newThings.markSeen },
    news: createHotelNewsControls(sources, shopControls.shop.locateImage),
    ownership: createOwnershipControls(sources),
    panelRequest: stage.panelRequest,
    picking: stage.picking,
    player: world.player,
    preferences,
    ...createOpinionControls(sources),
    profile,
    room: world.room,
    safety: createSafetyControls(sources),
    selection: stage.selection,
    progress,
    ...shopControls,
    snowstorm: createSnowstormControls(sources, { friends: session.friends, groups, profile, shop: shopControls.shop }),
    ...createStaffControls(sources),
    trade: { trade: world.trade, commands: session.panelCommands.trade },
    view: stage.view,
    ...createWiredToolControls(sources, { preferences, locateImage: shopControls.shop.locateImage }),
  };
};
