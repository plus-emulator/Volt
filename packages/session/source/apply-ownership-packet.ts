import type { RoomSettingsDescribedPacket } from '@volt/protocol';
import type { Ownership, RoomSettings, SettingsRefusal } from '@volt/world';
import type { PacketAppliers, PacketByKind } from './packet-appliers.ts';
import {
  ACCESS_BY_NUMBER,
  FLOOD_FILTERS,
  KICK_POLICIES,
  POWER_POLICIES,
  TRADE_POLICIES,
} from './room-policy-numbers.ts';

const REFUSALS_BY_DETAIL: Readonly<Record<string, SettingsRefusal>> = {
  idleSleepTimeoutSeconds: 'sleepTime',
  idleAutokickTimeoutSeconds: 'idleKickTime',
};

const readPolicies = (packet: RoomSettingsDescribedPacket) => ({
  access: ACCESS_BY_NUMBER[packet.access] ?? 'open',
  tradePolicy: TRADE_POLICIES[packet.tradePolicy] ?? 'nobody',
  mutePolicy: POWER_POLICIES[packet.mutePolicy] ?? 'owner',
  kickPolicy: KICK_POLICIES[packet.kickPolicy] ?? 'rightsHolders',
  banPolicy: POWER_POLICIES[packet.banPolicy] ?? 'owner',
  floodFilter: FLOOD_FILTERS[packet.floodFilter] ?? 'strict',
});

const readRoomSettings = (packet: RoomSettingsDescribedPacket): RoomSettings => ({
  ...packet,
  ...readPolicies(packet),
  canPetsEnter: packet.petEntry === 1,
  canPetsEat: packet.petEating === 1,
  canWalkThrough: packet.walkingThrough === 1,
  hasHiddenWalls: packet.wallHiding === 1,
});

const OWNERSHIP_PACKET_APPLIERS: PacketAppliers<Ownership> = {
  roomSettingsDescribed: (ownership, packet) => ownership.describe(readRoomSettings(packet)),
  roomSettingsSaved: (ownership) => ownership.confirmSave(),
  roomSettingsRefused: (ownership, { detail }) => ownership.refuseSave(REFUSALS_BY_DETAIL[detail] ?? 'rejected'),
  rightsHoldersListed: (ownership, { players }) => ownership.listRightsHolders(players),
  rightsGiven: (ownership, { player }) => ownership.addRightsHolder(player),
  rightsRemoved: (ownership, { accountId }) => ownership.removeRightsHolder(accountId),
  bannedPlayersListed: (ownership, { players }) => ownership.listBannedPlayers(players),
  banLifted: (ownership, { accountId }) => ownership.liftBan(accountId),
  occupiedTilesListed: (ownership, { tiles }) => ownership.listOccupiedTiles(tiles),
  filteredWordsListed: (ownership, { words }) => ownership.listFilteredWords(words),
};

export const applyOwnershipPacket = <Kind extends keyof PacketByKind>(
  ownership: Ownership,
  kind: Kind,
  packet: PacketByKind[Kind],
): void => OWNERSHIP_PACKET_APPLIERS[kind]?.(ownership, packet, performance.now());
