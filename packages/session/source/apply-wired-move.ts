import type { AvatarGlide, FurnitureGlide, WiredMove } from '@volt/protocol';
import type { Movement, Room, WallSpot } from '@volt/world';

const WALKING_STYLE = 0;

const glide = (move: AvatarGlide | FurnitureGlide, now: number): Movement => {
  const { fromX, fromY, fromZ, milliseconds, toX, toY, toZ } = move;
  const step = { origin: { x: fromX, y: fromY, z: fromZ }, startedAt: now, milliseconds };
  return { position: { x: toX, y: toY, z: toZ }, step: milliseconds > 0 ? step : undefined };
};

const glideAvatar = (room: Room, move: AvatarGlide, now: number): void => {
  const avatar = room.avatars.get(move.id);
  if (!avatar) return;
  const { bodyRotation, headRotation, style } = move;
  const posture = avatar.posture === 'walk' && style !== WALKING_STYLE ? 'stand' : avatar.posture;
  room.changeAvatar(move.id, { ...glide(move, now), bodyRotation, headRotation, posture });
};

const moveWallFurniture = (room: Room, id: number, spot: WallSpot): void => {
  const furniture = room.wallFurniture.get(id);
  if (furniture) room.placeWallFurniture({ ...furniture, spot });
};

export const applyWiredMove = (room: Room, move: WiredMove, now: number): void => {
  if (move.kind === 'furniture') {
    room.changeFloorFurniture(move.id, { ...glide(move, now), rotation: move.rotation });
  } else if (move.kind === 'avatar') {
    glideAvatar(room, move, now);
  } else if (move.kind === 'turn') {
    const { bodyRotation, headRotation, roomIndex } = move;
    room.changeAvatar(roomIndex, { bodyRotation, headRotation });
  } else {
    const { id, isRight, stepsAcross, stepsDown, x, y } = move;
    moveWallFurniture(room, id, { side: isRight ? 'right' : 'left', x, y, stepsAcross, stepsDown });
  }
};
