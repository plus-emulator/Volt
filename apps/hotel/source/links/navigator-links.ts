import { COMPETITION_ROOMS, OWN_ROOMS } from '@volt/world';
import { isId } from './is-id.ts';
import type { LinkReader, LinkReaders, LinkSources } from './link-target.ts';

const TABS: ReadonlySet<string> = new Set(['official_view', 'hotel_view', 'roomads_view', OWN_ROOMS]);

export const createNavigatorLinks = ({ browsing, navigator, openPanel, session }: LinkSources): LinkReaders => {
  const search = (query: string, category?: string) => (): void => browsing.browse(query, category);
  const goTo: LinkReader = ([place = '']) => {
    if (place === 'home' && navigator.homeRoomId > 0) return () => session.enterRoom(navigator.homeRoomId);
    if (place === 'random_friending_room') return session.navigator.enterRandomRoom;
    return isId(place) ? () => session.enterRoom(Number(place)) : undefined;
  };
  const readers: LinkReaders = {
    goto: goTo,
    search: ([first = '', ...rest]) =>
      TABS.has(first) ? search(rest.join('/'), first) : search([first, ...rest].join('/')),
    tag: (path) => search(`tag:${path.join('/')}`),
    tab: ([tab = '']) => search('', TABS.has(tab) ? tab : OWN_ROOMS),
    me: () => search('', OWN_ROOMS),
    competition: ([id = '']) => (isId(id) ? search(`${id}/0`, COMPETITION_ROOMS) : undefined),
    create: () => () => openPanel('create-room'),
  };
  return {
    navigator: ([action = '', ...path]) => {
      const read = Object.hasOwn(readers, action) ? readers[action] : undefined;
      return read ? read(path) : () => openPanel('navigator');
    },
  };
};
