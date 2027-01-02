import type {
  FloorFurniture as FurnitureEntry,
  FurnitureState,
  Recoloring,
  WallFurniture as WallEntry,
} from '@volt/protocol';
import {
  type FloorFurniture,
  type FurnitureUsers,
  type HighScores,
  PLAIN_FURNITURE,
  isRentableSpace,
  readRenterId,
  type Room,
  SCORE_PERIODS,
  SCORE_RULES,
  type SpaceTenant,
  type WallFurniture,
} from '@volt/world';
import { applyRoll } from './apply-roll.ts';
import { applyWiredMove } from './apply-wired-move.ts';
import { createApplier } from './packet-appliers.ts';
import { readGroupLook } from './read-group-look.ts';
import { readRental } from './read-rental.ts';
import { readSeedRarity } from './read-seed-rarity.ts';
import { readWallSpot } from './wall-spot.ts';

const USERS_BY_POLICY: Readonly<Record<number, FurnitureUsers>> = { 1: 'rightsHolders', 2: 'everyone' };

const readUsers = (usagePolicy: number): FurnitureUsers => USERS_BY_POLICY[usagePolicy] ?? 'nobody';

const SPACE_STATES: Readonly<Record<SpaceTenant, string>> = { nobody: '0', other: '1', player: '2' };

const findSpaceState = ({ ownSpace }: Room, state: FurnitureState): string | undefined =>
  isRentableSpace(state) ? SPACE_STATES[ownSpace.findTenant(readRenterId(state))] : undefined;

const readHighScores = ({
  periodNumber,
  ruleNumber,
  scores,
}: NonNullable<FurnitureState['highScores']>): HighScores => ({
  rule: SCORE_RULES[ruleNumber] ?? 'classic',
  period: SCORE_PERIODS[periodNumber] ?? 'allTime',
  scores,
});

const readState = (room: Room, state: FurnitureState) => ({
  state: findSpaceState(room, state) ?? state.value,
  properties: state.properties,
  texts: state.texts,
  numbers: state.numbers,
  damage: state.damage,
  seedRarity: readSeedRarity(state),
  highScores: state.highScores && readHighScores(state.highScores),
  groupLook: readGroupLook(state),
});

const readFloorFurniture = (
  room: Room,
  { extra, height, id, ownerId, rotation, secondsToExpiration, state, typeId, usagePolicy, x, y, z }: FurnitureEntry,
): FloorFurniture => ({
  ...PLAIN_FURNITURE,
  id,
  typeId,
  position: { x, y, z },
  rotation,
  height: height > 0 ? height : undefined,
  ...readState(room, state),
  rental: readRental(secondsToExpiration),
  wrapping: extra,
  ownerId,
  limitedEdition: state.limitedEdition,
  usableBy: readUsers(usagePolicy),
});

const readWallFurniture = ({
  id,
  ownerId,
  secondsToExpiration,
  state,
  typeId,
  usagePolicy,
  wallPosition,
}: WallEntry): WallFurniture => ({
  id,
  typeId,
  ownerId,
  spot: readWallSpot(wallPosition),
  state,
  rental: readRental(secondsToExpiration),
  usableBy: readUsers(usagePolicy),
});

const recolorFurniture = (room: Room, { blue, furnitureIds, green, red }: Recoloring): void => {
  for (const id of furnitureIds) {
    const properties = new Map(room.floorFurniture.get(id)?.properties);
    properties.set('r', String(red)).set('g', String(green)).set('b', String(blue));
    room.changeFloorFurniture(id, { properties });
  }
};

export const applyFurniturePacket = createApplier<Room>({
  floorFurnitureListed: (room, { furniture, owners }) => {
    room.furnitureOwners.remember(owners);
    for (const entry of furniture) room.placeFloorFurniture(readFloorFurniture(room, entry));
  },
  floorFurnitureAdded: (room, { furniture, ownerName }) => {
    room.furnitureOwners.remember([{ ownerId: furniture.ownerId, ownerName }]);
    room.placeFloorFurniture(readFloorFurniture(room, furniture));
  },
  floorFurnitureUpdated: (room, { furniture }) => room.placeFloorFurniture(readFloorFurniture(room, furniture)),
  floorFurnitureStateChanged: (room, { furnitureId, state }) =>
    room.changeFloorFurniture(furnitureId, readState(room, state)),
  floorFurnitureStatesChanged: (room, { changes }) => {
    for (const { furnitureId, state } of changes) room.changeFloorFurniture(furnitureId, readState(room, state));
  },
  wiredMoved: (room, { moves }, now) => {
    for (const move of moves) applyWiredMove(room, move, now);
  },
  gateMoved: (room, { furnitureId, isOpen }) => room.changeFloorFurniture(furnitureId, { state: String(isOpen) }),
  floorFurnitureRemoved: (room, { furnitureId, playerId }) =>
    room.removeFurniture({ kind: 'floor', id: furnitureId }, playerId),
  floorFurnitureConcealed: (room, { furnitureIds }) => {
    for (const id of furnitureIds) room.removeFurniture({ kind: 'floor', id });
  },
  wallFurnitureConcealed: (room, { furnitureIds }) => {
    for (const id of furnitureIds) room.removeFurniture({ kind: 'wall', id });
  },
  furnitureRecolored: (room, { recolorings }) => {
    for (const recoloring of recolorings) recolorFurniture(room, recoloring);
  },
  objectsRolled: applyRoll,
  wallFurnitureListed: (room, { furniture, owners }) => {
    room.furnitureOwners.remember(owners);
    for (const entry of furniture) room.placeWallFurniture(readWallFurniture(entry));
  },
  wallFurnitureAdded: (room, { furniture, ownerName }) => {
    room.furnitureOwners.remember([{ ownerId: furniture.ownerId, ownerName }]);
    room.placeWallFurniture(readWallFurniture(furniture));
  },
  wallFurnitureUpdated: (room, { furniture }) => room.placeWallFurniture(readWallFurniture(furniture)),
  wallFurnitureRemoved: (room, { furnitureId, playerId }) =>
    room.removeFurniture({ kind: 'wall', id: furnitureId }, playerId),
});
