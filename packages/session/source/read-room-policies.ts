import type { RoomDescribedPacket } from '@volt/protocol';
import type { RoomPolicies } from '@volt/world';

const TRADE_POLICIES: readonly RoomPolicies['trade'][] = ['nobody', 'owner', 'everyone'];
const RIGHTS_HOLDERS_POLICY = 1;
const EVERYONE_POLICY = 2;

export const readRoomPolicies = ({ banPolicy, kickPolicy, mutePolicy, room }: RoomDescribedPacket): RoomPolicies => ({
  trade: TRADE_POLICIES[room.tradePolicy] ?? 'nobody',
  kick: kickPolicy === EVERYONE_POLICY ? 'everyone' : 'rightsHolders',
  mute: mutePolicy === RIGHTS_HOLDERS_POLICY ? 'rightsHolders' : 'owner',
  ban: banPolicy === RIGHTS_HOLDERS_POLICY ? 'rightsHolders' : 'owner',
  hasGroup: room.group !== undefined,
});
