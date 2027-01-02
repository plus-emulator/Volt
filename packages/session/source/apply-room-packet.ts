import type { Avatar as AvatarEntry } from '@volt/protocol';
import {
  type Avatar,
  findRiddenPet,
  FloorPlan,
  PLAIN_AVATAR,
  type Room,
  type RoomRefusal,
  StackingMap,
} from '@volt/world';
import { addSeconds } from './add-seconds.ts';
import { clamp } from './clamp.ts';
import { limitName } from './limit-name.ts';
import { createApplier } from './packet-appliers.ts';
import { findExpressionName } from './expression-numbers.ts';
import { readAvatarStatus } from './read-avatar-status.ts';
import { readRoomPolicies } from './read-room-policies.ts';
import { readRoomQueue } from './read-room-queue.ts';
import { readSpeech } from './read-speech.ts';
import { boundRoomTags } from './room-tags.ts';

const JUMP_EXPRESSION = 10;
const WRONG_PASSWORD_ERROR = -100_002;
const KICKED_ERROR = 4008;
const REFUSALS_BY_REASON: Readonly<Record<number, RoomRefusal>> = { 1: 'full', 4: 'banned', 5: 'blocked' };
const QUEUE_REASON = 3;
const QUEUE_REFUSALS: Readonly<Record<string, RoomRefusal>> = { queue_full: 'queueFull', na: 'queueClosed' };
const DECORATED_PARTS = ['floor', 'wallpaper', 'landscape'] as const;
const THINNEST = -2;
const THICKEST = 1;
const ZOOMED_WALL_STEPS = 16;
const STANDARD_WALL_STEPS = 32;

const readRefusal = (reason: number, detail: string): RoomRefusal =>
  reason === QUEUE_REASON ? (QUEUE_REFUSALS[detail] ?? 'queueFailed') : (REFUSALS_BY_REASON[reason] ?? 'denied');

const readPetState = (details: AvatarEntry['details']): Partial<Avatar> =>
  details.kind === 'pet'
    ? {
        petPosture: details.posture,
        isRidden: details.isRidden,
        hasSaddle: details.hasSaddle,
        canBreed: details.canBreed,
        canRevive: details.canRevive,
        hasBreedingPermission: details.hasBreedingPermission,
        petLevel: details.level,
        plantRarity: details.rarity,
      }
    : {};

const readOwner = (details: AvatarEntry['details']): Avatar['owner'] =>
  'ownerId' in details && details.ownerId > 0 ? { id: details.ownerId, name: details.ownerName } : undefined;

const readBotMenu = (details: AvatarEntry['details']): Avatar['botMenu'] =>
  details.kind === 'bot' ? details.skills.map((skill) => ({ skill, value: '' })) : [];

const readThickness = (thickness: number): number => clamp(thickness, THINNEST, THICKEST);

const readBadgeRank = (badgesRank: number): number | undefined => (badgesRank > 0 ? badgesRank : undefined);

const readAvatar = ({
  accountId,
  details,
  figure,
  motto,
  name,
  roomIndex,
  rotation,
  x,
  y,
  z,
}: AvatarEntry): Avatar => ({
  ...PLAIN_AVATAR,
  kind: details.kind,
  roomIndex,
  accountId,
  owner: readOwner(details),
  name: limitName(name),
  figure,
  gender: 'gender' in details ? details.gender : '',
  motto,
  groupId: 'groupId' in details ? details.groupId : 0,
  groupName: 'groupName' in details ? details.groupName : '',
  achievementScore: 'achievementScore' in details ? details.achievementScore : 0,
  badgeRank: 'badgesRank' in details ? readBadgeRank(details.badgesRank) : undefined,
  isRoomGroupMember: 'roomGroupRole' in details && details.roomGroupRole > 0,
  position: { x, y, z },
  botMenu: readBotMenu(details),
  ...readPetState(details),
  headRotation: rotation,
  bodyRotation: rotation,
});

const freeRiddenPet = (room: Room, rider: Avatar | undefined): void => {
  const pet = rider && findRiddenPet(room.avatars, rider);
  if (pet) room.changeAvatar(pet.roomIndex, { isRidden: false });
};

const keepActivity = (avatar: Avatar, known: Avatar | undefined): Avatar => {
  if (known?.accountId !== avatar.accountId) return avatar;
  const { carriedItemId, danceNumber, effectNumber, rightsLevel } = known;
  return { ...avatar, carriedItemId, danceNumber, effectNumber, rightsLevel };
};

export const applyRoomPacket = createApplier<Room>({
  playerDescribed: (room, { id }) => room.recognizePlayer(id),
  roomReady: (room, { roomId }) => {
    if (room.visit.phase !== 'spectating') room.startEntry(roomId);
  },
  roomConnected: (room, { roomId }) => {
    if (room.visit.phase === 'spectating') room.startEntry(roomId);
  },
  roomQueueShown: (room, { lines, roomId }) => {
    const queue = readRoomQueue(lines);
    if (queue && roomId === room.visit.roomId) room.standInQueue(queue);
  },
  watchingStarted: (room, { roomId }) => {
    if (roomId === room.visit.roomId) room.startWatching();
  },
  watchingEnded: (room, { roomId }) => {
    if (room.visit.phase === 'spectating') room.startEntry(roomId);
  },
  raidProtectionOffered: (room, { canManage, roomId }) => {
    if (roomId === room.visit.roomId) room.applyPolicies({ canManageRaidProtection: canManage });
  },
  roomClosed: (room) => room.leave(),
  roomRefused: (room, { detail, reason }) => room.refuseEntry(readRefusal(reason, detail)),
  hotelError: (room, { code }) => {
    if (code === WRONG_PASSWORD_ERROR) room.refuseEntry('wrongPassword');
    if (code === KICKED_ERROR) room.refuseEntry('kicked');
  },
  doorbellRung: (room, { playerName }) => {
    if (playerName === '') room.waitAtDoor();
    else room.visitorsAtDoor.add(playerName);
  },
  doorKeptShut: (room, { playerName }) => {
    if (playerName === '') room.refuseEntry('denied');
    else room.visitorsAtDoor.forget(playerName);
  },
  doorOpened: (room, { playerName }) => room.visitorsAtDoor.forget(playerName),
  roomEntered: (room) => room.finishEntry(),
  roomDescribed: (room, description) => {
    if (description.room.id !== room.visit.roomId) return;
    const { name, ownerName, tags } = description.room;
    room.describe({ name, ownerName, tags: boundRoomTags(tags) });
    const policies = readRoomPolicies(description);
    room.applyPolicies({ ...policies, isMuted: policies.isMuted || room.policies.isMuted });
  },
  roomMuted: (room, { isMuted }) => room.applyPolicies({ isMuted }),
  chatPaused: (room, { seconds }, now) => room.applyPolicies({ chatResumesAt: addSeconds(now, seconds) }),
  roomFlagsChanged: (room, { isChooserBlocked }) => room.applyPolicies({ isChooserBlocked }),
  roomEntryTile: (room, entryTile) => room.markEntryTile(entryTile),
  floorPlan: (room, { heightmap, hiddenAreas, isZoomedIn, wallHeight }) => {
    room.buildFloor(new FloorPlan(heightmap, wallHeight), isZoomedIn ? ZOOMED_WALL_STEPS : STANDARD_WALL_STEPS);
    for (const area of hiddenAreas) room.hideArea(area.furnitureId, area.isOn ? area : undefined);
  },
  areaHidden: (room, area) => room.hideArea(area.furnitureId, area.isOn ? area : undefined),
  buildingAllowed: (room, { rightsLevel }) => room.grantRights(rightsLevel),
  buildingForbidden: (room) => room.grantRights(0),
  stackingListed: (room, { stackingCodes, width }) => room.receiveStackingMap(new StackingMap(width, stackingCodes)),
  stackingChanged: (room, { changes }) => {
    for (const { stackingCode, x, y } of changes) room.stackingMap.change({ x, y }, stackingCode);
  },
  roomAppearance: (room, { part, value }) => {
    const decoratedPart = DECORATED_PARTS.find((known) => known === part);
    if (decoratedPart) room.decorate({ [decoratedPart]: value });
  },
  wallSettings: (room, { floorThickness, isHidden, wallThickness }) =>
    room.decorate({
      hasHiddenWalls: isHidden,
      wallThickness: readThickness(wallThickness),
      floorThickness: readThickness(floorThickness),
    }),
  avatarsAdded: (room, { avatars }) => {
    for (const entry of avatars) room.addAvatar(keepActivity(readAvatar(entry), room.avatars.get(entry.roomIndex)));
  },
  avatarStatusesChanged: (room, { statuses }, now) => {
    for (const status of statuses) {
      const { roomIndex } = status;
      const { gesture, placement, signNumber } = readAvatarStatus(status, room.avatars.get(roomIndex), now);
      room.changeAvatar(roomIndex, placement);
      if (gesture !== undefined) room.perform({ kind: 'gesture', roomIndex, gesture });
      if (signNumber !== undefined) {
        room.perform({ kind: 'expression', roomIndex, expression: { name: 'sign', signNumber } });
      }
    }
  },
  avatarExpressed: (room, { expression, roomIndex }) => {
    room.changeAvatar(roomIndex, { isJumping: expression === JUMP_EXPRESSION });
    const name = findExpressionName(expression);
    if (name) room.perform({ kind: 'expression', roomIndex, expression: { name, signNumber: undefined } });
  },
  avatarUsedHabbicon: (room, { habbiconId, roomIndex }) => room.perform({ kind: 'habbicon', roomIndex, habbiconId }),
  avatarNumberShown: (room, { number, roomIndex }) => room.perform({ kind: 'number', roomIndex, number }),
  avatarDanced: (room, { dance, roomIndex }) => room.changeAvatar(roomIndex, { danceNumber: dance }),
  avatarGotEffect: (room, { delay, effect, roomIndex }) =>
    room.changeAvatar(roomIndex, { effectNumber: effect, effectDelay: delay }),
  avatarFellAsleep: (room, { isAsleep, roomIndex }) => room.changeAvatar(roomIndex, { isAsleep }),
  avatarCarriedItem: (room, { itemId, roomIndex }) => room.changeAvatar(roomIndex, { carriedItemId: itemId }),
  avatarChangedFigure: (room, { achievementScore, badgesRank, figure, gender, motto, roomIndex }) =>
    room.changeAvatar(roomIndex, { achievementScore, badgeRank: readBadgeRank(badgesRank), figure, gender, motto }),
  avatarChangedGroup: (room, { groupId, groupName, roomIndex }) => room.changeAvatar(roomIndex, { groupId, groupName }),
  avatarRemoved: (room, { roomIndex }) => {
    freeRiddenPet(room, room.avatars.get(roomIndex));
    room.removeAvatar(roomIndex);
  },
  avatarSpoke: (room, packet) => room.speak(packet.roomIndex, readSpeech(packet, 'talk')),
  avatarShouted: (room, packet) => room.speak(packet.roomIndex, readSpeech(packet, 'shout')),
  avatarWhispered: (room, packet) => room.speak(packet.roomIndex, readSpeech(packet, 'whisper')),
});
