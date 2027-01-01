import type { HolderReference } from '@volt/world';
import type { RoomScene } from '../room-scene.ts';
import type { HolderPlace } from './darkness-dresser.ts';

const HALF_AVATAR_HEIGHT = 46;

export const locateHolder = (scene: RoomScene, { id, kind }: HolderReference): HolderPlace | undefined => {
  if (kind === 'avatar') {
    const foot = scene.avatars.findPoint(id);
    return foot && { foot, center: { x: foot.x, y: foot.y - HALF_AVATAR_HEIGHT } };
  }
  const foot = scene.furnitureFinder.findPoint({ id, kind });
  const top = scene.furnitureFinder.findTop({ id, kind });
  return foot && top && { foot, center: { x: top.x, y: (foot.y + top.y) / 2 } };
};
