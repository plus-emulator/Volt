import type { RoomDescribedPacket } from '@volt/protocol';
import type { RoomPolicies } from '@volt/world';
import { KICK_POLICIES, POWER_POLICIES, TRADE_POLICIES } from './room-policy-numbers.ts';

export const readRoomPolicies = ({
  banPolicy,
  isMuted,
  kickPolicy,
  mutePolicy,
  room,
}: RoomDescribedPacket): Omit<RoomPolicies, 'isChooserBlocked' | 'chatResumesAt' | 'canManageRaidProtection'> => ({
  trade: TRADE_POLICIES[room.tradePolicy] ?? 'nobody',
  kick: KICK_POLICIES[kickPolicy] ?? 'rightsHolders',
  mute: POWER_POLICIES[mutePolicy] ?? 'owner',
  ban: POWER_POLICIES[banPolicy] ?? 'owner',
  isMuted,
  group: room.group,
});
