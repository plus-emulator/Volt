import type { RoomView } from '@volt/interface';
import type { AvatarTop, Point, RoomScene } from '@volt/scene';
import type { Avatar, HolderReference, Room } from '@volt/world';

const UNNOTICED_MOVE = 4;

type AvatarFollower = RoomView['followAvatar'];
type HolderFollower = RoomView['followHolder'];
type PointFinder = () => Point | undefined;

interface FollowerSurroundings {
  readonly room: Room;
  readonly scene: RoomScene;
  readonly locateOnScreen: (point: Point) => Point;
}

export class ScreenFollowers {
  readonly #surroundings: FollowerSurroundings;
  readonly #followers = new Set<() => void>();
  readonly followAvatar = this.#createAvatarFollower('frame');
  readonly followFigure = this.#createAvatarFollower('figure');
  readonly followHolder = this.#createHolderFollower('figure');
  readonly followHolderFrame = this.#createHolderFollower('frame');

  constructor(surroundings: FollowerSurroundings) {
    this.#surroundings = surroundings;
  }

  update(): void {
    for (const follow of this.#followers) follow();
  }

  #createAvatarFollower(top: AvatarTop): AvatarFollower {
    return ({ accountId, kind }, onMove) => {
      const isFollowed = (avatar: Avatar | undefined): boolean =>
        avatar?.kind === kind && avatar.accountId === accountId;
      let roomIndex = -1;
      const findRoomIndex = (): number => {
        const { avatars } = this.#surroundings.room;
        if (!isFollowed(avatars.get(roomIndex))) roomIndex = avatars.values().find(isFollowed)?.roomIndex ?? -1;
        return roomIndex;
      };
      return this.#follow(this.#createTopFinder(findRoomIndex, top), onMove);
    };
  }

  #createHolderFollower(top: AvatarTop): HolderFollower {
    return ({ id, kind }: HolderReference, onMove) => {
      const { scene } = this.#surroundings;
      const findTop =
        kind === 'avatar' ? this.#createTopFinder(() => id, top) : () => scene.furnitureFinder.findTop({ id, kind });
      return this.#follow(findTop, onMove);
    };
  }

  #createTopFinder(findRoomIndex: () => number, top: AvatarTop): PointFinder {
    const { scene } = this.#surroundings;
    let shownHeight = 0;
    return () => {
      const roomIndex = findRoomIndex();
      const point = scene.avatars.findPoint(roomIndex);
      if (!point) return undefined;
      const height = scene.avatars.measureHeight(roomIndex, top);
      if (Math.abs(height - shownHeight) > UNNOTICED_MOVE) shownHeight = height;
      return { x: point.x, y: point.y - shownHeight };
    };
  }

  #follow(findTop: PointFinder, onMove: (top: Point | undefined) => void): () => void {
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
}
