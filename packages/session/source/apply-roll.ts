import type { ObjectsRolledPacket } from '@volt/protocol';
import { type Movement, type Room, STEP_MILLISECONDS } from '@volt/world';

export const applyRoll = (
  room: Room,
  { cargo, fromX, fromY, rider, rollerId, toX, toY }: ObjectsRolledPacket,
  now: number,
): void => {
  const slide = (fromZ: number, toZ: number): Movement => ({
    position: { x: toX, y: toY, z: toZ },
    step: { origin: { x: fromX, y: fromY, z: fromZ }, startedAt: now, milliseconds: STEP_MILLISECONDS },
  });
  room.changeFloorFurniture(rollerId, { rolledAt: now });
  for (const { fromZ, furnitureId, toZ } of cargo) room.changeFloorFurniture(furnitureId, slide(fromZ, toZ));
  const avatar = rider && room.avatars.get(rider.roomIndex);
  if (!avatar) return;
  const posture = avatar.posture === 'walk' ? 'stand' : avatar.posture;
  room.changeAvatar(rider.roomIndex, { ...slide(rider.fromZ, rider.toZ), posture });
};
