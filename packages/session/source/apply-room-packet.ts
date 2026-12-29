import type {
  Avatar as AvatarEntry,
  FloorFurniture as FurnitureEntry,
  FurnitureState,
  Recoloring,
  WallFurniture as WallEntry,
} from '@volt/protocol';
import {
  type Avatar,
  type FloorFurniture,
  FloorPlan,
  type HighScores,
  PLAIN_FURNITURE,
  type PlacementRefusal,
  type Room,
  type RoomRefusal,
  SCORE_PERIODS,
  SCORE_RULES,
  StackingMap,
  type WallFurniture,
} from '@volt/world';
import type { PacketAppliers, PacketByKind } from './packet-appliers.ts';
import { EXPRESSION_NAMES } from './expression-names.ts';
import { readAvatarStatus, readPetGesture, readSignNumber } from './read-avatar-status.ts';
import { applyRoll } from './apply-roll.ts';
import { readGroupLook } from './read-group-look.ts';
import { readRoomPolicies } from './read-room-policies.ts';
import { readWallSpot } from './wall-spot.ts';

const WRONG_PASSWORD_ERROR = -100_002;
const REFUSALS_BY_REASON: Readonly<Record<number, RoomRefusal>> = { 1: 'full', 4: 'banned', 5: 'blocked' };
export const PLACEMENT_TOPIC = 'furni_placement_error';
const PLACEMENT_REFUSALS: Readonly<Record<string, PlacementRefusal>> = {
  '${room.error.cant_set_item}': 'blocked',
  '${room.error.cant_set_not_owner}': 'forbidden',
  '${room.error.type_limit}': 'limited',
};
const PET_REFUSALS: Readonly<Record<number, PlacementRefusal>> = { 1: 'petsForbidden', 2: 'petsLimited', 4: 'blocked' };
const ZOOMED_WALL_STEPS = 16;
const STANDARD_WALL_STEPS = 32;

const readHighScores = ({
  periodNumber,
  ruleNumber,
  scores,
}: NonNullable<FurnitureState['highScores']>): HighScores => ({
  rule: SCORE_RULES[ruleNumber] ?? 'classic',
  period: SCORE_PERIODS[periodNumber] ?? 'allTime',
  scores,
});

const readState = (state: FurnitureState) => ({
  state: state.value,
  properties: state.properties,
  texts: state.texts,
  numbers: state.numbers,
  highScores: state.highScores && readHighScores(state.highScores),
  groupLook: readGroupLook(state),
});

const readFloorFurniture = ({
  extra,
  id,
  ownerId,
  rotation,
  state,
  typeId,
  x,
  y,
  z,
}: FurnitureEntry): FloorFurniture => ({
  ...PLAIN_FURNITURE,
  id,
  typeId,
  position: { x, y, z },
  rotation,
  ...readState(state),
  wrapping: extra,
  ownerId,
});

const readWallFurniture = ({ id, typeId, wallPosition, state }: WallEntry): WallFurniture => ({
  id,
  typeId,
  spot: readWallSpot(wallPosition),
  state,
});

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
  kind: details.kind,
  roomIndex,
  accountId,
  owner: 'ownerId' in details ? { id: details.ownerId, name: details.ownerName } : undefined,
  name,
  figure,
  gender: 'gender' in details ? details.gender : '',
  motto,
  groupId: 'groupId' in details ? details.groupId : 0,
  groupName: 'groupName' in details ? details.groupName : '',
  achievementScore: 'achievementScore' in details ? details.achievementScore : 0,
  rightsLevel: 0,
  isRoomGroupMember: 'roomGroupRole' in details && details.roomGroupRole > 0,
  danceNumber: 0,
  effectNumber: 0,
  carriedItemId: 0,
  isAsleep: false,
  isTyping: false,
  position: { x, y, z },
  step: undefined,
  posture: 'stand',
  petPosture: 'posture' in details ? details.posture : '',
  postureHeight: 0,
  headRotation: rotation,
  bodyRotation: rotation,
});

const keepActivity = (avatar: Avatar, known: Avatar | undefined): Avatar => {
  if (known?.accountId !== avatar.accountId) return avatar;
  const { carriedItemId, danceNumber, effectNumber, rightsLevel } = known;
  return { ...avatar, carriedItemId, danceNumber, effectNumber, rightsLevel };
};

const recolorFurniture = (room: Room, { blue, furnitureIds, green, red }: Recoloring): void => {
  for (const id of furnitureIds) {
    const properties = new Map(room.floorFurniture.get(id)?.properties);
    properties.set('r', String(red)).set('g', String(green)).set('b', String(blue));
    room.changeFloorFurniture(id, { properties });
  }
};

const ROOM_PACKET_APPLIERS: PacketAppliers<Room> = {
  roomReady: (room, { roomId }) => {
    room.clear();
    room.startEntry(roomId);
  },
  roomClosed: (room) => room.leave(),
  roomRefused: (room, { reason }) => room.refuseEntry(REFUSALS_BY_REASON[reason] ?? 'denied'),
  hotelError: (room, { code }) => {
    if (code === WRONG_PASSWORD_ERROR) room.refuseEntry('wrongPassword');
  },
  doorbellRung: (room, { playerName }) => {
    if (playerName === '') room.waitAtDoor();
    else room.hearDoorbell(playerName);
  },
  doorKeptShut: (room, { playerName }) => {
    if (playerName === '') room.refuseEntry('denied');
    else room.forgetVisitor(playerName);
  },
  doorOpened: (room, { playerName }) => room.forgetVisitor(playerName),
  noticeShown: (room, { details, topic }) => {
    const reason = topic === PLACEMENT_TOPIC && PLACEMENT_REFUSALS[details[0]?.text ?? ''];
    if (reason) room.refusePlacement(reason);
  },
  petPlacementRefused: (room, { reason }) => room.refusePlacement(PET_REFUSALS[reason] ?? 'blocked'),
  roomEntered: (room) => room.finishEntry(),
  roomDescribed: (room, description) => {
    if (description.room.id === room.visit.roomId) room.applyPolicies(readRoomPolicies(description));
  },
  roomEntryTile: (room, { x, y }) => room.markEntryTile({ x, y }),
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
  roomAppearance: (room, { part, value }) => room.decorate({ [part]: value }),
  wallSettings: (room, { floorThickness, isHidden, wallThickness }) =>
    room.decorate({ hasHiddenWalls: isHidden, wallThickness, floorThickness }),
  floorFurnitureListed: (room, { furniture }) => {
    for (const entry of furniture) room.placeFloorFurniture(readFloorFurniture(entry));
  },
  floorFurnitureAdded: (room, { furniture }) => room.placeFloorFurniture(readFloorFurniture(furniture)),
  floorFurnitureUpdated: (room, { furniture }) => room.placeFloorFurniture(readFloorFurniture(furniture)),
  floorFurnitureStateChanged: (room, { furnitureId, state }) =>
    room.changeFloorFurniture(furnitureId, readState(state)),
  gateMoved: (room, { furnitureId, isOpen }) => room.changeFloorFurniture(furnitureId, { state: String(isOpen) }),
  floorFurnitureRemoved: (room, { furnitureId }) => room.removeFloorFurniture(furnitureId),
  floorFurnitureConcealed: (room, { furnitureIds }) => {
    for (const id of furnitureIds) room.removeFloorFurniture(id);
  },
  wallFurnitureConcealed: (room, { furnitureIds }) => {
    for (const id of furnitureIds) room.removeWallFurniture(id);
  },
  furnitureRecolored: (room, { recolorings }) => {
    for (const recoloring of recolorings) recolorFurniture(room, recoloring);
  },
  objectsRolled: applyRoll,
  wallFurnitureListed: (room, { furniture }) => {
    for (const entry of furniture) room.placeWallFurniture(readWallFurniture(entry));
  },
  wallFurnitureAdded: (room, { furniture }) => room.placeWallFurniture(readWallFurniture(furniture)),
  wallFurnitureUpdated: (room, { furniture }) => room.placeWallFurniture(readWallFurniture(furniture)),
  wallFurnitureRemoved: (room, { furnitureId }) => room.removeWallFurniture(furnitureId),
  avatarsAdded: (room, { avatars }) => {
    for (const entry of avatars) room.addAvatar(keepActivity(readAvatar(entry), room.avatars.get(entry.roomIndex)));
  },
  avatarStatusesChanged: (room, { statuses }, now) => {
    for (const status of statuses) {
      room.changeAvatar(status.roomIndex, readAvatarStatus(status, room.avatars.get(status.roomIndex), now));
      const gesture = readPetGesture(status);
      if (gesture !== undefined) room.gesture(status.roomIndex, gesture);
      const signNumber = readSignNumber(status);
      if (signNumber !== undefined) room.express(status.roomIndex, { name: 'sign', signNumber });
    }
  },
  avatarExpressed: (room, { expression, roomIndex }) => {
    const name = EXPRESSION_NAMES[expression];
    if (name) room.express(roomIndex, { name, signNumber: undefined });
  },
  avatarDanced: (room, { dance, roomIndex }) => room.changeAvatar(roomIndex, { danceNumber: dance }),
  avatarGotEffect: (room, { effect, roomIndex }) => room.changeAvatar(roomIndex, { effectNumber: effect }),
  avatarFellAsleep: (room, { isAsleep, roomIndex }) => room.changeAvatar(roomIndex, { isAsleep }),
  avatarCarriedItem: (room, { itemId, roomIndex }) => room.changeAvatar(roomIndex, { carriedItemId: itemId }),
  avatarTyped: (room, { roomIndex, typing }) => room.changeAvatar(roomIndex, { isTyping: typing === 1 }),
  avatarChangedFigure: (room, { achievementScore, figure, gender, motto, roomIndex }) =>
    room.changeAvatar(roomIndex, { achievementScore, figure, gender, motto }),
  avatarChangedGroup: (room, { groupId, groupName, roomIndex }) => room.changeAvatar(roomIndex, { groupId, groupName }),
  avatarRemoved: (room, { roomIndex }) => room.removeAvatar(roomIndex),
  avatarSpoke: (room, { gesture, roomIndex, text }) => room.speak(roomIndex, { gesture, text, volume: 'talk' }),
  avatarShouted: (room, { gesture, roomIndex, text }) => room.speak(roomIndex, { gesture, text, volume: 'shout' }),
  avatarWhispered: (room, { gesture, roomIndex, text }) => room.speak(roomIndex, { gesture, text, volume: 'whisper' }),
};

export const applyRoomPacket = <Kind extends keyof PacketByKind>(
  room: Room,
  kind: Kind,
  packet: PacketByKind[Kind],
): void => ROOM_PACKET_APPLIERS[kind]?.(room, packet, performance.now());
