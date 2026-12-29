import { type Friend, readFriend } from './friend.ts';
import type { PacketReader } from './packet-reader.ts';

const REMOVED = -1;

export type FriendChange =
  { readonly kind: 'removed'; readonly friendId: number } | { readonly kind: 'described'; readonly friend: Friend };

export const readFriendChange = (reader: PacketReader): FriendChange =>
  reader.readInteger() === REMOVED
    ? { kind: 'removed', friendId: reader.readInteger() }
    : { kind: 'described', friend: readFriend(reader) };
