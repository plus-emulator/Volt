import type { RoomView } from '@volt/interface';
import type { Point, RoomScene } from '@volt/scene';
import { type Avatar, findPetSpecies, type Room } from '@volt/world';

const HEAD_HEIGHT = 92;
const HORSE_HEAD_HEIGHT = 84;
const PET_HEAD_HEIGHT = 56;

interface FollowerSurroundings {
  readonly room: Room;
  readonly scene: RoomScene;
  readonly locateOnScreen: (point: Point) => Point;
}

const findHeadHeight = (avatar: Avatar): number => {
  if (avatar.kind !== 'pet') return HEAD_HEIGHT;
  return findPetSpecies(avatar) === 'horse' ? HORSE_HEAD_HEIGHT : PET_HEAD_HEIGHT;
};

export class ScreenFollowers {
  readonly #surroundings: FollowerSurroundings;
  readonly #followers = new Set<() => void>();

  constructor(surroundings: FollowerSurroundings) {
    this.#surroundings = surroundings;
  }

  readonly followAvatar: RoomView['followAvatar'] = ({ accountId, kind }, onMove) => {
    const isFollowed = (avatar: Avatar | undefined): boolean => avatar?.kind === kind && avatar.accountId === accountId;
    let roomIndex = -1;
    return this.#follow(() => {
      const { avatars } = this.#surroundings.room;
      if (!isFollowed(avatars.get(roomIndex))) roomIndex = avatars.values().find(isFollowed)?.roomIndex ?? -1;
      return this.#findHead(avatars.get(roomIndex));
    }, onMove);
  };

  readonly followHolder: RoomView['followHolder'] = ({ id, kind }, onMove) => {
    const { room, scene } = this.#surroundings;
    return this.#follow(
      () => (kind === 'avatar' ? this.#findHead(room.avatars.get(id)) : scene.furnitureFinder.findTop({ id, kind })),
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
