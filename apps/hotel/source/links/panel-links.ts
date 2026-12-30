import { CLUB_PAGE_LINK, type PanelName } from '@volt/interface';
import { canUseChooser, isRoomOwner, type Preferences } from '@volt/world';
import type { LinkReader, LinkReaders, LinkSources } from './link-target.ts';

const INVENTORY_SECTIONS: ReadonlyMap<string, string> = new Map([
  ['furni', 'furniture'],
  ['pets', 'pet'],
  ['bots', 'bot'],
  ['badges', 'badge'],
]);

const WIRED_PAGES: ReadonlyMap<string, string> = new Map([
  ['variable_overview', 'variables'],
  ['inspection', 'inspection'],
  ['chests', 'chests'],
  ['settings', 'settings'],
]);

const BUBBLE_CHOICES: ReadonlyMap<string, (isHidden: boolean) => boolean> = new Map<
  string,
  (isHidden: boolean) => boolean
>([
  ['show', () => true],
  ['hide', () => false],
  ['toggle', (isHidden: boolean) => !isHidden],
]);

const readBubbleLink =
  (preferences: Preferences): LinkReader =>
  ([choice = '']) => {
    const choose = BUBBLE_CHOICES.get(choice);
    return choose && (() => preferences.hideBubbles(choose(preferences.hasHiddenBubbles)));
  };

export const createToolLinks = ({ openPanel, preferences, room }: LinkSources): LinkReaders => {
  const open =
    (name: PanelName, canOpen = true): LinkReader =>
    () =>
      canOpen ? () => openPanel(name) : undefined;
  return {
    camera: open('camera'),
    'chat-history': open('past-chat'),
    'floor-editor': open('floor', isRoomOwner(room)),
    'furni-chooser': open('furniture'),
    games: open('snowstorm'),
    habbicons: open('habbicons'),
    habbopages: (path) => () => openPanel('habbo-page', path.join('/')),
    'user-chooser': open('avatars', canUseChooser(room)),
    voltbubblehidden: readBubbleLink(preferences),
    settings: open('settings'),
    'user-settings':
      ([, section]) =>
      () =>
        openPanel('settings', section),
    'wired-tools':
      ([action, page]) =>
      () =>
        openPanel('wired', action === 'tab' ? page : undefined),
  };
};

const refuseWiredMenu = ({ contributions }: LinkSources): void => {
  const close = contributions.questions.add({
    id: 'wiredmenu',
    title: 'Invalid room',
    text: 'You need to be in your own room or a room with Wired read rights to open the Wired menu.',
    acceptTitle: 'OK',
    declineTitle: undefined,
    field: undefined,
    onAnswer: () => close(),
  });
};

const ignoreLink = (): void => undefined;

export const createPanelLinks = (sources: LinkSources): LinkReaders => {
  const { catalogue, openPanel, reports, room, settings, wired } = sources;
  const openShop = (pageLink: string) => (): void => {
    if (pageLink) catalogue.wantPage(pageLink);
    openPanel('catalogue');
  };
  const openFigure: LinkReader = () => () => openPanel('figure');
  const openFriends: LinkReader = () => () => openPanel('friends');
  const openProgress =
    (section: string): LinkReader =>
    () =>
    () =>
      openPanel('progress-window', section);
  return {
    achievements: openProgress('achievements'),
    'avatar-editor': openFigure,
    avatareditor: openFigure,
    'badge-leaderboard': openProgress('badge-ranking'),
    badge_leaderboard: openProgress('badge-ranking'),
    catalog: ([action, ...page]) => (action === 'warehouse' ? () => openPanel('warehouse') : openShop(page.join('/'))),
    cursed_dragon_adoption: ([action]) => (action === 'open' ? () => openPanel('dragon-adoption') : undefined),
    dailytasks: settings.hasDailyTasks === false ? () => ignoreLink : openProgress('daily-tasks'),
    friends: openFriends,
    'friends-messenger': openFriends,
    habboUI: ([, window]) => {
      if (window === 'vault') return () => openPanel('earnings');
      return window === 'hccenter' ? () => openPanel('club') : openShop(CLUB_PAGE_LINK);
    },
    help: ([action]) =>
      action === 'report' && room.visit.phase === 'inside'
        ? () => reports.start({ kind: 'room', roomId: room.visit.roomId })
        : () => openPanel('safety'),
    inventory:
      ([, tab = '']) =>
      () =>
        tab === 'effects' ? openPanel('effects') : openPanel('inventory', INVENTORY_SECTIONS.get(tab)),
    openView: ([view]) => (view === 'calendar' ? () => openPanel('calendar') : undefined),
    questengine:
      ([section]) =>
      () =>
        openPanel('progress-window', section === 'achievements' ? section : 'quests'),
    quests: openProgress('quests'),
    reward_track: openProgress('reward-tracks'),
    talent: openProgress('talents'),
    wiredmenu:
      ([, page = '']) =>
      () =>
        wired.canRead ? openPanel('wired', WIRED_PAGES.get(page)) : refuseWiredMenu(sources),
  };
};
