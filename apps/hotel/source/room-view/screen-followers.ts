import type { RoomView } from '@volt/interface';
import type { AvatarTop, Point, RoomScene } from '@volt/scene';
import type { Avatar, HolderReference, Room } from '@volt/world';

const UNNOTICED_MOVE = 4;

type AvatarFollower = RoomView['followAvatar'];
type HolderFollower = RoomView['followHolder'];
type MoveListener = (top: Point | undefined) => void;

export class ScreenFollowers {
  readonly #room: Room;
  readonly #scene: RoomScene;
  readonly #followers = new Set<() => void>();
  readonly followAvatar = this.#createAvatarFollower('frame');
  readonly followFigure = this.#createAvatarFollower('figure');
  readonly followHolder = this.#createHolderFollower('figure');
  readonly followHolderFrame = this.#createHolderFollower('frame');
  readonly followHolderTile = this.#createHolderFollower('tile');
  #roomShift: Point = { x: 0, y: 0 };
  #pixelSize = 1;
  #avatarChangeCount = 0;

  constructor(room: Room, scene: RoomScene) {
    this.#room = room;
    this.#scene = scene;
    room.subscribe(({ kind }) => {
      if (kind === 'avatar' || kind === 'cleared') this.#avatarChangeCount += 1;
    });
  }

  update(roomShift: Point, pixelSize: number): void {
    this.#roomShift = roomShift;
    this.#pixelSize = pixelSize;
    for (const follow of this.#followers) follow();
  }

  #createAvatarFollower(top: AvatarTop): AvatarFollower {
    return ({ accountId, kind }, onMove) => {
      const isFollowed = (avatar: Avatar | undefined): boolean =>
        avatar?.kind === kind && avatar.accountId === accountId;
      let roomIndex = -1;
      let searchedAt = -1;
      const findRoomIndex = (): number => {
        if (searchedAt === this.#avatarChangeCount) return roomIndex;
        searchedAt = this.#avatarChangeCount;
        const { avatars } = this.#room;
        if (!isFollowed(avatars.get(roomIndex))) roomIndex = avatars.values().find(isFollowed)?.roomIndex ?? -1;
        return roomIndex;
      };
      return this.#followTop(findRoomIndex, top, onMove);
    };
  }

  #createHolderFollower(part: AvatarTop | 'tile'): HolderFollower {
    return ({ id, kind }: HolderReference, onMove) => {
      const { avatars, furnitureFinder } = this.#scene;
      const findFurniture = part === 'tile' ? 'findPoint' : 'findTop';
      if (kind !== 'avatar') return this.#follow(() => furnitureFinder[findFurniture]({ id, kind }), onMove);
      return part === 'tile'
        ? this.#follow(() => avatars.findPoint(id), onMove)
        : this.#followTop(() => id, part, onMove);
    };
  }

  #followTop(findRoomIndex: () => number, top: AvatarTop, onMove: MoveListener): () => void {
    const { avatars } = this.#scene;
    let shownHeight = 0;
    const findHeight = (): number => {
      const height = avatars.measureHeight(findRoomIndex(), top);
      if (Math.abs(height - shownHeight) > UNNOTICED_MOVE) shownHeight = height;
      return shownHeight;
    };
    return this.#follow(() => avatars.findPoint(findRoomIndex()), onMove, findHeight);
  }

  #follow(findPoint: () => Point | undefined, onMove: MoveListener, findHeight = (): number => 0): () => void {
    let shown: Point | undefined;
    const follow = (): void => {
      const point = findPoint();
      if (!point) {
        if (shown) onMove(undefined);
        shown = undefined;
        return;
      }
      const x = (point.x + this.#roomShift.x) * this.#pixelSize;
      const y = (point.y - findHeight() + this.#roomShift.y) * this.#pixelSize;
      if (x === shown?.x && y === shown.y) return;
      shown = { x, y };
      onMove(shown);
    };
    this.#followers.add(follow);
    follow();
    return () => this.#followers.delete(follow);
  }
}
