import { COMPETITION_ROOMS, OWN_ROOMS } from '@volt/world';
import { isId } from './is-id.ts';
import type { LinkReader, LinkReaders, LinkSources } from './link-target.ts';

const SUGGESTIONS: ReadonlySet<string> = new Set(['random_friending_room', 'predefined_noob_lobby']);
const TABS: ReadonlySet<string> = new Set(['official_view', 'hotel_view', 'roomads_view', OWN_ROOMS]);

export const createNavigatorLinks = ({ browsing, navigator, openPanel, room, session }: LinkSources): LinkReaders => {
  const search = (query: string, category?: string) => (): void => browsing.browse(query, category);
  const goTo: LinkReader = ([place = '']) => {
    if (place === 'home' && navigator.homeRoomId > 0) return () => session.enterRoom(navigator.homeRoomId);
    if (SUGGESTIONS.has(place)) return () => session.navigator.enterSuggestedRoom(place);
    return isId(place) ? () => session.enterRoom(Number(place)) : undefined;
  };
  const openRaidProtection: LinkReader =
    ([place = '']) =>
    () => {
      const { policies, visit } = room;
      const isInRoom = visit.phase === 'inside' && place === String(visit.roomId);
      if (isInRoom && policies.canManageRaidProtection) openPanel('raid-protection');
    };
  const readers: LinkReaders = {
    goto: goTo,
    search: ([first = '', ...rest]) =>
      TABS.has(first) ? search(rest.join('/'), first) : search([first, ...rest].join('/')),
    tag: (path) => search(`tag:${path.join('/')}`),
    tab: ([tab = '']) => search('', TABS.has(tab) ? tab : OWN_ROOMS),
    me: () => search('', OWN_ROOMS),
    competition: ([id = '']) => (isId(id) ? search(`${id}/0`, COMPETITION_ROOMS) : undefined),
    raidprotection: openRaidProtection,
    create: () => () => openPanel('create-room'),
  };
  return {
    navigator: ([action = '', ...path]) => {
      const read = Object.hasOwn(readers, action) ? readers[action] : undefined;
      return read ? read(path) : () => openPanel('navigator');
    },
  };
};
