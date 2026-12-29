import type { TurnStep } from '@volt/interface';
import type { RoomScene } from '@volt/scene';
import type { FloorFurniture, Room } from '@volt/world';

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

interface ShownProduct {
  readonly room: Room;
  readonly scene: RoomScene;
  readonly shownId: number;
}

export const turnProduct = ({ room, scene, shownId }: ShownProduct, step: TurnStep): void => {
  const furniture = room.floorFurniture.get(shownId);
  const avatar = room.avatars.get(shownId);
  if (furniture) room.placeFloorFurniture(findTurnedFurniture(scene, furniture, step));
  if (!avatar) return;
  const rotation = (avatar.bodyRotation + step + ROTATION_COUNT) % ROTATION_COUNT;
  room.changeAvatar(shownId, { bodyRotation: rotation, headRotation: rotation });
};
