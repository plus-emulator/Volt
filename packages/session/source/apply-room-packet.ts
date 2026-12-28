import type {
  Avatar as AvatarEntry,
  FloorFurniture as FurnitureEntry,
  IncomingPacket,
  WallFurniture as WallEntry,
} from '@volt/protocol';
import type { Avatar, FloorFurniture, Room, WallFurniture } from '@volt/world';
import { readAvatarStatus } from './read-avatar-status.ts';

type PacketByKind = { readonly [Packet in IncomingPacket as Packet['kind']]: Packet };
type RoomPacketAppliers = {
  readonly [Kind in keyof PacketByKind]?: (room: Room, packet: PacketByKind[Kind], now: number) => void;
};

const readFloorFurniture = ({ id, typeId, x, y, z, rotation, state }: FurnitureEntry): FloorFurniture => ({
  id,
  typeId,
  position: { x, y, z },
  rotation,
  state: state.value,
});

const readWallFurniture = ({ id, typeId, wallPosition, state }: WallEntry): WallFurniture => ({
  id,
  typeId,
  wallPosition,
  state,
});

const readAvatar = ({ accountId, details, figure, name, roomIndex, rotation, x, y, z }: AvatarEntry): Avatar => ({
  kind: details.kind,
  roomIndex,
  accountId,
  name,
  figure,
  gender: 'gender' in details ? details.gender : '',
  position: { x, y, z },
  step: undefined,
  posture: 'stand',
  postureHeight: 0,
  headRotation: rotation,
  bodyRotation: rotation,
});

const ROOM_PACKET_APPLIERS: RoomPacketAppliers = {
  roomReady: (room) => room.clear(),
  roomClosed: (room) => room.clear(),
  roomEntered: (room) => room.finishEntry(),
  roomEntryTile: (room, { x, y }) => room.markEntryTile({ x, y }),
  floorPlan: (room, { heightmap }) => room.buildFloor(heightmap),
  roomAppearance: (room, { part, value }) => room.decorate({ [part]: value }),
  wallSettings: (room, { floorThickness, isHidden, wallThickness }) =>
    room.decorate({ hasHiddenWalls: isHidden, wallThickness, floorThickness }),
  floorFurnitureListed: (room, { furniture }) => {
    for (const entry of furniture) room.placeFloorFurniture(readFloorFurniture(entry));
  },
  floorFurnitureAdded: (room, { furniture }) => room.placeFloorFurniture(readFloorFurniture(furniture)),
  floorFurnitureUpdated: (room, { furniture }) => room.placeFloorFurniture(readFloorFurniture(furniture)),
  floorFurnitureStateChanged: (room, { furnitureId, state }) =>
    room.changeFloorFurnitureState(furnitureId, state.value),
  floorFurnitureRemoved: (room, { furnitureId }) => room.removeFloorFurniture(furnitureId),
  wallFurnitureListed: (room, { furniture }) => {
    for (const entry of furniture) room.placeWallFurniture(readWallFurniture(entry));
  },
  wallFurnitureAdded: (room, { furniture }) => room.placeWallFurniture(readWallFurniture(furniture)),
  wallFurnitureUpdated: (room, { furniture }) => room.placeWallFurniture(readWallFurniture(furniture)),
  wallFurnitureRemoved: (room, { furnitureId }) => room.removeWallFurniture(furnitureId),
  avatarsAdded: (room, { avatars }) => {
    for (const avatar of avatars) room.addAvatar(readAvatar(avatar));
  },
  avatarStatusesChanged: (room, { statuses }, now) => {
    for (const status of statuses) room.moveAvatar(status.roomIndex, readAvatarStatus(status, now));
  },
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
