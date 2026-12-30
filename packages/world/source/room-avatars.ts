import type { Avatar, AvatarPlacement } from './avatar.ts';
import type { BlockList } from './block-list.ts';

const dropNewActivity = (known: Avatar, changed: Avatar): Avatar => ({
  ...changed,
  danceNumber: known.danceNumber,
  carriedItemId: known.carriedItemId,
  isAsleep: known.isAsleep,
  isTyping: known.isTyping,
  isJumping: known.isJumping && changed.isJumping,
});

export class RoomAvatars {
  readonly #avatars = new Map<number, Avatar>();
  readonly #blockList: BlockList;
  readonly #onChange: (roomIndex: number) => void;
  #ownAccountId = 0;

  constructor(blockList: BlockList, onChange: (roomIndex: number) => void) {
    this.#blockList = blockList;
    this.#onChange = onChange;
    blockList.subscribe(() => this.#markBlocked());
  }

  get byRoomIndex(): ReadonlyMap<number, Avatar> {
    return this.#avatars;
  }

  place(avatar: Avatar): void {
    const isBlocked = this.#isBlocked(avatar);
    const isOwn = this.#isOwn(avatar);
    const isSame = avatar.isBlocked === isBlocked && avatar.isOwn === isOwn;
    this.#avatars.set(avatar.roomIndex, isSame ? avatar : { ...avatar, isBlocked, isOwn });
    this.#onChange(avatar.roomIndex);
  }

  recognize(accountId: number): void {
    this.#ownAccountId = accountId;
    for (const avatar of this.#avatars.values()) if (avatar.isOwn !== this.#isOwn(avatar)) this.place(avatar);
  }

  change(roomIndex: number, change: AvatarPlacement | Partial<Avatar>): void {
    const avatar = this.#avatars.get(roomIndex);
    if (!avatar) return;
    const changed = { ...avatar, ...change };
    this.place(avatar.isBlocked ? dropNewActivity(avatar, changed) : changed);
  }

  remove(roomIndex: number): void {
    if (this.#avatars.delete(roomIndex)) this.#onChange(roomIndex);
  }

  clear(): void {
    this.#avatars.clear();
  }

  #isBlocked({ accountId, kind }: Avatar): boolean {
    return kind === 'player' && this.#blockList.blockedIds.has(accountId);
  }

  #isOwn({ accountId, kind }: Avatar): boolean {
    return kind === 'player' && accountId === this.#ownAccountId;
  }

  #markBlocked(): void {
    for (const avatar of this.#avatars.values()) {
      if (avatar.isBlocked !== this.#isBlocked(avatar)) this.place(avatar);
    }
  }
}
