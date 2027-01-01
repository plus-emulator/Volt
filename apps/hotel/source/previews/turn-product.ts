import type { TurnStep } from '@volt/interface';
import type { RoomScene } from '@volt/scene';
import type { FloorFurniture, Room } from '@volt/world';
import { hangOnOtherWall, SHOWN_ID } from './staged-placements.ts';

const ROTATION_COUNT = 8;

const findTurnedFurniture = (scene: RoomScene, furniture: FloorFurniture, step: TurnStep): FloorFurniture => {
  const turns = [furniture];
  let turned = scene.findTurnedFurniture(furniture);
  while (turned && turned.rotation !== furniture.rotation && turns.length < ROTATION_COUNT) {
    turns.push(turned);
    turned = scene.findTurnedFurniture(turned);
  }
  return turns.at(step) ?? furniture;
};

export const turnProduct = (room: Room, scene: RoomScene, step: TurnStep): void => {
  const floorFurniture = room.floorFurniture.get(SHOWN_ID);
  const wallFurniture = room.wallFurniture.get(SHOWN_ID);
  if (floorFurniture) room.placeFloorFurniture(findTurnedFurniture(scene, floorFurniture, step));
  if (wallFurniture) room.placeWallFurniture(hangOnOtherWall(wallFurniture));
};
