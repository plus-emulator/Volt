import { CLUB_PAGE_LINK, type PanelName } from '@volt/interface';
import { DONATE_TO_SELF, canUseChooser, chooseVisitedRoom, isRoomOwner } from '@volt/world';
import { createTourTarget } from './guide-links.ts';
import type { LinkReader, LinkReaders, LinkSources } from './link-target.ts';

const INVENTORY_SECTIONS: ReadonlyMap<string, string> = new Map([
  ['furni', 'furniture'],
  ['pets', 'pet'],
  ['bots', 'bot'],
  ['badges', 'badge'],
]);

const SETTINGS_SECTIONS: ReadonlyMap<string, string> = new Map([
  ['audio', 'sound'],
  ['chat', 'chat'],
]);

const HELP_PANELS: ReadonlyMap<string, PanelName> = new Map([
  ['habboway', 'habbo-way'],
  ['safetybooklet', 'safety-booklet'],
]);

const PAGE_PATH_PART = /^[\w-]+(\.\w+)?$/;
const TRACK_ID_PATTERN = /^\w{1,64}$/;
const TREASURE_PATTERN = /^[\w-]{1,64}$/;

const VOLT_WIRED_PAGES: ReadonlyMap<string, string> = new Map([['variables', 'variable_overview']]);

const BUBBLE_CHOICES: ReadonlyMap<string, (isHidden: boolean) => boolean> = new Map<
  string,
  (isHidden: boolean) => boolean
>([
  ['show', () => true],
  ['hide', () => false],
  ['toggle', (isHidden: boolean) => !isHidden],
]);

const readBubbleLink =
  ({ hasHiddenBubbles, hideBubbles }: LinkSources): LinkReader =>
  ([choice = '']) => {
    const choose = BUBBLE_CHOICES.get(choice);
    return choose && (() => hideBubbles(choose(hasHiddenBubbles())));
  };

const ignoreLink = (): void => undefined;

export const createToolLinks = (sources: LinkSources): LinkReaders => {
  const { openPanel, player, room } = sources;
  const open =
    (name: PanelName, canOpen = true): LinkReader =>
    () =>
      canOpen ? () => openPanel(name) : undefined;
  return {
    camera: player.canUseCamera ? open('camera') : () => ignoreLink,
    'chat-history': open('past-chat'),
    'floor-editor': open('floor', isRoomOwner(room)),
    'furni-chooser': open('furniture'),
    games: open('snowstorm'),
    habbicons: open('habbicons'),
    habbopages: (path) =>
      path.every((part) => PAGE_PATH_PART.test(part)) ? () => openPanel('habbo-page', path.join('/')) : undefined,
    'user-chooser': open('avatars', canUseChooser(room)),
    voltbubblehidden: readBubbleLink(sources),
    selfdonation: open('donation', player.permissions.has(DONATE_TO_SELF)),
    settings: open('settings'),
    'user-settings':
      ([, section = '']) =>
      () =>
        openPanel('settings', SETTINGS_SECTIONS.get(section)),
    'wired-tools':
      ([action, page = '']) =>
      () =>
        openPanel('wired', action === 'tab' ? `open/${VOLT_WIRED_PAGES.get(page) ?? page}` : undefined),
  };
};

const refuseWiredMenu = ({ contributions }: LinkSources): void => {
  const close = contributions.questions.add({
    id: 'wiredmenu',
    title: { key: 'wiredmenu.invalid_room.title' },
    text: { key: 'wiredmenu.invalid_room.desc' },
    acceptTitle: { key: 'generic.ok' },
    declineTitle: undefined,
    field: undefined,
    onAnswer: () => close(),
  });
};

const readWiredLink =
  (sources: LinkSources): LinkReader =>
  ([action, ...place]) =>
    action === 'open' || action === 'logs'
      ? () =>
          sources.wired.canRead ? sources.openPanel('wired', [action, ...place].join('/')) : refuseWiredMenu(sources)
      : undefined;

const readTrackLink =
  (openPanel: LinkSources['openPanel']): LinkReader =>
  ([action, id = '']) =>
  () =>
    openPanel('reward-tracks', action === 'open' && TRACK_ID_PATTERN.test(id) ? id : undefined);

const readMessengerLink =
  ({ conversationWindow, friends, openPanel }: LinkSources): LinkReader =>
  ([id]) =>
  () => {
    const friendId = [Number(id), conversationWindow.currentFriendId()].find((known = 0) =>
      friends.friendsById.has(known),
    );
    if (friendId === undefined) openPanel('friends');
    else conversationWindow.open(friendId);
  };

export const createShopLinks = ({ openPanel }: LinkSources): LinkReaders => {
  const openShop = (pageLink: string) => (): void => openPanel('catalogue', pageLink);
  return {
    catalog: ([action, ...page]) => {
      if (action === 'warehouse') return () => openPanel('warehouse');
      return action === 'club_buy' ? () => openPanel('club') : openShop(page.join('/'));
    },
    habboUI: ([, window]) => {
      if (window === 'vault') return () => openPanel('earnings');
      return window === 'hccenter' ? () => openPanel('club') : openShop(CLUB_PAGE_LINK);
    },
  };
};

const readQuestLink =
  ({ openPanel }: LinkSources): LinkReader =>
  ([section]) =>
  () =>
    openPanel('quests', section);

const readTreasureLink =
  ({ session }: LinkSources): LinkReader =>
  ([huntName = '', code = '']) =>
    [huntName, code].every((part) => TREASURE_PATTERN.test(part))
      ? () => session.panelCommands.campaigns.findTreasure(huntName, code)
      : undefined;

export const createPanelLinks = (sources: LinkSources): LinkReaders => {
  const { openPanel, reportWindow, room, settings } = sources;
  const openFigure: LinkReader =
    ([part]) =>
    () =>
      openPanel(part === 'namechange' ? 'change-name' : 'figure');
  const openFriends: LinkReader = () => () => openPanel('friends');
  const openProgress =
    (name: PanelName): LinkReader =>
    () =>
    () =>
      openPanel(name);
  return {
    achievements: openProgress('achievements'),
    'avatar-editor': openFigure,
    avatareditor: openFigure,
    'badge-leaderboard': openProgress('badge-ranking'),
    badge_leaderboard: openProgress('badge-ranking'),
    cursed_dragon_adoption: ([action]) => (action === 'open' ? () => openPanel('dragon-adoption') : undefined),
    dailytasks: settings.hasDailyTasks === false ? () => ignoreLink : openProgress('daily-tasks'),
    friends: openFriends,
    'friends-messenger': openFriends,
    help: ([action = '']) => {
      if (action === 'tour') return createTourTarget(sources);
      return action === 'report' && room.visit.phase === 'inside'
        ? () => reportWindow.open(chooseVisitedRoom(room.visit))
        : () => openPanel(HELP_PANELS.get(action) ?? 'safety');
    },
    inventory:
      ([, tab = '']) =>
      () =>
        tab === 'effects' ? openPanel('effects') : openPanel('inventory', INVENTORY_SECTIONS.get(tab)),
    messenger: readMessengerLink(sources),
    openView: ([view]) => (view === 'calendar' ? () => openPanel('calendar') : undefined),
    questengine:
      ([section, category]) =>
      () =>
        section === 'achievements' ? openPanel(section, category) : openPanel('quests'),
    quests: readQuestLink(sources),
    reward_track: readTrackLink(openPanel),
    talent:
      ([, trackName]) =>
      () =>
        openPanel('talents', trackName),
    treasurehunt: readTreasureLink(sources),
    wiredmenu: readWiredLink(sources),
  };
};
