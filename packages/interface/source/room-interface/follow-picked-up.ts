import type { FurnitureReference } from '@volt/world';
import { onCleanup } from 'solid-js';
import type { RoomControls } from '../room-controls.ts';
import type { RoomView, ScreenPoint } from '../room-view.ts';

const locateOnWall = (view: RoomView, furniture: FurnitureReference): ScreenPoint | undefined => {
  let place: ScreenPoint | undefined;
  const forget = view.followHolder(furniture, (top) => (place = top));
  forget();
  return place;
};

export const followPickedUp = ({ building, contents, player, room, view }: RoomControls): void => {
  const locate = (furniture: FurnitureReference): ScreenPoint | undefined => {
    const position = furniture.kind === 'floor' && room.floorFurniture.get(furniture.id)?.position;
    if (!position) return locateOnWall(view, furniture);
    const shift = view.roomShift();
    const { x, y } = view.locatePosition(position);
    return { x: shift.x + x, y: shift.y + y };
  };
  onCleanup(
    room.subscribe((change) => {
      if (change.kind !== 'pickedUp' || change.playerId !== player.details?.id) return;
      const { furniture } = change;
      const removed = room.findFurniture(furniture);
      const start = locate(furniture);
      if (!removed || !start || contents.contents.lastGiftId === furniture.id) return;
      const { state, typeId } = removed;
      import('../toolbar-flight/fly-picked-up.ts')
        .then(({ flyPickedUp }) => flyPickedUp(building, { ...furniture, state, typeId }, start))
        .catch(() => undefined);
    }),
  );
};
