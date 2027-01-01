import { EVERY_ROOM, OWN_ROOMS, type RoomSearch } from '@volt/world';
import { isId } from '../is-id.ts';
import type { LinkReader, LinkReaders, LinkSources } from './link-target.ts';

const TABS: ReadonlySet<string> = new Set(['official_view', 'hotel_view', 'roomads_view', 'myworld_view']);

export const createNavigatorLinks = ({ navigator, openPanel, session }: LinkSources): LinkReaders => {
  const search = (wanted: RoomSearch) => (): void => {
    navigator.changeSearch(wanted);
    openPanel('navigator');
  };
  const goTo: LinkReader = ([place = '']) => {
    if (place === 'home' && navigator.homeRoomId > 0) return () => session.enterRoom(navigator.homeRoomId);
    if (place === 'random_friending_room') return session.navigator.enterRandomRoom;
    return isId(place) ? () => session.enterRoom(Number(place)) : undefined;
  };
  const readers: LinkReaders = {
    goto: goTo,
    search: ([first = '', ...rest]) =>
      search(
        TABS.has(first)
          ? { category: first, query: rest.join('/') }
          : { ...EVERY_ROOM, query: [first, ...rest].join('/') },
      ),
    tag: (path) => search({ ...EVERY_ROOM, query: `tag:${path.join('/')}` }),
    tab: ([tab = '']) => search({ category: TABS.has(tab) ? tab : 'myworld_view', query: '' }),
    me: () => search(OWN_ROOMS),
    create: () => session.navigator.startCreating,
  };
  return {
    navigator: ([action = '', ...path]) => {
      const read = Object.hasOwn(readers, action) ? readers[action] : undefined;
      return read ? read(path) : () => openPanel('navigator');
    },
  };
};
