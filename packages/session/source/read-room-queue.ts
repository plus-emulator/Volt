import type { RoomQueueShownPacket } from '@volt/protocol';
import type { RoomQueue } from '@volt/world';

const CLUB_PLACE = 'c';
const PLAIN_PLACE = 'd';
const LINES_BY_TARGET: Readonly<Record<number, RoomQueue['line']>> = { 1: 'spectators', 2: 'visitors' };

export const readRoomQueue = (lines: RoomQueueShownPacket['lines']): RoomQueue | undefined => {
  const current = lines[0];
  const line = current && LINES_BY_TARGET[current.target];
  if (!line) return undefined;
  const clubPlace = current.places.find(({ name }) => name === CLUB_PLACE);
  const place = clubPlace ?? current.places.find(({ name }) => name === PLAIN_PLACE);
  if (!place) return undefined;
  const canWatch = lines.some(({ target }) => LINES_BY_TARGET[target] === 'spectators');
  return { line, place: place.placesBefore + 1, isClubPlace: clubPlace !== undefined, canWatch };
};
