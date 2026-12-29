import { CLUB_PAGE_LINK, type PanelName } from '@volt/interface';
import { canUseChooser, isRoomOwner } from '@volt/world';
import type { LinkReader, LinkReaders, LinkSources } from './link-target.ts';

const INVENTORY_SECTIONS: ReadonlyMap<string, string> = new Map([
  ['furni', 'furniture'],
  ['pets', 'pet'],
  ['bots', 'bot'],
  ['badges', 'badge'],
  ['effects', 'effect'],
]);

const WIRED_PAGES: ReadonlyMap<string, string> = new Map([
  ['variable_overview', 'variables'],
  ['inspection', 'inspection'],
]);

export const createToolLinks = ({ openPanel, player, room, staffDesk }: LinkSources): LinkReaders => {
  const open =
    (name: PanelName, canOpen = true): LinkReader =>
    () =>
      canOpen ? () => openPanel(name) : undefined;
  return {
    camera: open('camera'),
    'chat-history': open('safety'),
    'floor-editor': open('floor', isRoomOwner(room)),
    'furni-chooser': open('furniture'),
    'mod-tools': ([action]) => {
      if (!player.permissions.has('moderation.tool')) return undefined;
      const isOpen = staffDesk.page !== undefined;
      return action === 'hide' || (action === 'toggle' && isOpen)
        ? staffDesk.close
        : () => {
            if (staffDesk.page === undefined) staffDesk.open({ kind: 'reports' });
          };
    },
    games: open('snowstorm'),
    habbicons: open('habbicons'),
    habbopages: (path) => () => openPanel('habbo-page', path.join('/')),
    'user-chooser': open('avatars', canUseChooser(room)),
    'wired-tools':
      ([action, page]) =>
      () =>
        openPanel('wired', action === 'tab' ? page : undefined),
  };
};

export const createPanelLinks = ({ catalogue, openPanel, reports, room }: LinkSources): LinkReaders => {
  const openShop = (pageLink: string) => (): void => {
    if (pageLink) catalogue.wantPage(pageLink);
    openPanel('catalogue');
  };
  const openFigure: LinkReader = () => () => openPanel('figure');
  const openFriends: LinkReader = () => () => openPanel('friends');
  const openSettings: LinkReader = () => () => openPanel('settings');
  const openProgress =
    (section: string): LinkReader =>
    () =>
    () =>
      openPanel('progress', section);
  return {
    achievements: openProgress('achievements'),
    'avatar-editor': openFigure,
    avatareditor: openFigure,
    'badge-leaderboard': openProgress('badge-ranking'),
    badge_leaderboard: openProgress('badge-ranking'),
    catalog: ([action, ...page]) => (action === 'warehouse' ? () => openPanel('warehouse') : openShop(page.join('/'))),
    cursed_dragon_adoption: ([action]) => (action === 'open' ? () => openPanel('dragon-adoption') : undefined),
    dailytasks: openProgress('daily-tasks'),
    friends: openFriends,
    'friends-messenger': openFriends,
    habboUI: ([, window]) => (window === 'vault' ? () => openPanel('earnings') : openShop(CLUB_PAGE_LINK)),
    help: ([action]) =>
      action === 'report' && room.visit.phase === 'inside'
        ? () => reports.start({ kind: 'room', roomId: room.visit.roomId })
        : () => openPanel('safety'),
    inventory:
      ([, tab = '']) =>
      () =>
        openPanel('inventory', INVENTORY_SECTIONS.get(tab)),
    openView: ([view]) => (view === 'calendar' ? () => openPanel('progress', 'calendar') : undefined),
    questengine:
      ([section]) =>
      () =>
        openPanel('progress', section === 'achievements' ? section : 'quests'),
    quests: openProgress('quests'),
    reward_track: openProgress('reward-tracks'),
    settings: openSettings,
    talent: openProgress('talents'),
    'user-settings': openSettings,
    wiredmenu:
      ([, page = '']) =>
      () =>
        openPanel('wired', WIRED_PAGES.get(page)),
  };
};
