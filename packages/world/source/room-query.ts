export type RoomFilter = '' | 'roomname' | 'owner' | 'tag' | 'group';

interface RoomQuery {
  readonly filter: RoomFilter;
  readonly text: string;
}

const PREFIXED_FILTERS = ['roomname', 'owner', 'tag', 'group'] as const;

export const joinRoomQuery = ({ filter, text }: RoomQuery): string => (filter ? `${filter}:${text}` : text);

export const splitRoomQuery = (query: string): RoomQuery => {
  const filter = PREFIXED_FILTERS.find((name) => query.toLowerCase().startsWith(`${name}:`)) ?? '';
  return { filter, text: filter ? query.slice(filter.length + 1) : query };
};
