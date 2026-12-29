import type { RoomView } from '@volt/interface';
import type { Point, RoomScene } from '@volt/scene';
import type { Avatar, Room } from '@volt/world';
import { findHeadHeight } from './find-head-height.ts';

interface FollowerSurroundings {
  readonly room: Room;
  readonly scene: RoomScene;
  readonly locateOnScreen: (point: Point) => Point;
}

export class ScreenFollowers {
  readonly #surroundings: FollowerSurroundings;
  readonly #followers = new Set<() => void>();

  constructor(surroundings: FollowerSurroundings) {
    this.#surroundings = surroundings;
  }

  readonly followAvatar: RoomView['followAvatar'] = ({ accountId, kind }, onMove) =>
    this.#follow(() => {
      const avatars = this.#surroundings.room.avatars.values();
      return this.#findHead(avatars.find((avatar) => avatar.kind === kind && avatar.accountId === accountId));
    }, onMove);

  readonly followHolder: RoomView['followHolder'] = ({ id, kind }, onMove) => {
    const { room, scene } = this.#surroundings;
    return this.#follow(
      () => (kind === 'avatar' ? this.#findHead(room.avatars.get(id)) : scene.findFurnitureTop({ id, kind })),
      onMove,
    );
  };

  update(): void {
    for (const follow of this.#followers) follow();
  }

  #follow(findTop: () => Point | undefined, onMove: (top: Point | undefined) => void): () => void {
    let shownTop: Point | undefined;
    const follow = (): void => {
      const point = findTop();
      const top = point && this.#surroundings.locateOnScreen(point);
      if (top?.x !== shownTop?.x || top?.y !== shownTop?.y) onMove(top);
      shownTop = top;
    };
    this.#followers.add(follow);
    follow();
    return () => this.#followers.delete(follow);
  }

  #findHead(avatar: Avatar | undefined): Point | undefined {
    const point = avatar && this.#surroundings.scene.findAvatarPoint(avatar.roomIndex);
    return point && { x: point.x, y: point.y - findHeadHeight(avatar) };
  }
}
