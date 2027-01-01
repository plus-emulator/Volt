import { onCleanup } from 'solid-js';
import type { HotelControls } from '../hotel-controls.ts';
import type { ScreenPoint } from '../room-view.ts';

export const followPickedUp = (
  controls: Pick<HotelControls, 'building' | 'contents' | 'player' | 'room' | 'view'>,
): void => {
  const { contents, player, room, view } = controls;
  onCleanup(
    room.subscribe((change) => {
      if (change.kind !== 'pickedUp' || change.playerId !== player.details?.id) return;
      const { furniture } = change;
      const removed = room.findFurniture(furniture);
      if (!removed || contents.takeOpenedGift(furniture.id)) return;
      let wallPlace: ScreenPoint | undefined;
      if (furniture.kind === 'wall') view.followHolder(furniture, (top) => (wallPlace = top))();
      import('../toolbar-flight/fly-picked-up.ts')
        .then(({ flyPickedUp }) => flyPickedUp(controls, { removed, furniture, wallPlace }))
        .catch(() => undefined);
    }),
  );
};
