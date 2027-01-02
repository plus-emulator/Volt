import type { Overlap, ScreenPoint } from '@volt/interface';
import type { Point, RoomScene, SpriteOwner, TouchedFurniture } from '@volt/scene';
import type { HotelSession } from '@volt/session';
import type { Player, Room, Tile, WiredRoom } from '@volt/world';
import type { FurnitureUser } from './furniture-user.ts';
import { identifyHolder, type RoomSelection } from './room-selection.ts';

const OVERLAP_DISTANCE = 13;

interface ClickSources {
  readonly isClickThrough: () => boolean;
  readonly player: Player;
  readonly wiredRoom: WiredRoom;
  readonly room: Room;
  readonly scene: RoomScene;
  readonly selection: RoomSelection;
  readonly session: HotelSession;
  readonly user: FurnitureUser;
}

const findTileBehind = (room: Room, roomIndex: number): Tile | undefined => {
  const avatar = room.avatars.get(roomIndex);
  if (!avatar) return undefined;
  const angle = (avatar.bodyRotation * Math.PI) / 4;
  const { x, y } = avatar.position;
  return { x: x - Math.round(Math.sin(angle)), y: y + Math.round(Math.cos(angle)) };
};

export class RoomClicks {
  readonly #sources: ClickSources;
  #awaited: Extract<SpriteOwner, { kind: 'avatar' }> | undefined;

  constructor(sources: ClickSources) {
    this.#sources = sources;
    const { cinematic, clicks } = sources.wiredRoom;
    clicks.subscribe(() => this.#readAnswer());
    cinematic.subscribe(() => {
      if (cinematic.rules?.canWalk === false) sources.scene.tileMarks.pointAt(undefined);
    });
  }

  readonly isPassedThrough = (owner: SpriteOwner): boolean => this.#isSpectating() || this.#isPassedByRules(owner);

  canPress(owner: SpriteOwner | undefined): boolean {
    if (!owner || this.isPassedThrough(owner)) return false;
    return owner.kind === 'avatar' || this.#sources.user.canUse(owner);
  }

  canMoveView(): boolean {
    return !this.#sources.wiredRoom.cinematic.rules;
  }

  readonly findWalkTile = (point: Point, owner: SpriteOwner | undefined): Tile | undefined => {
    const { scene, wiredRoom } = this.#sources;
    if (this.#isSpectating() || wiredRoom.cinematic.rules?.canWalk === false) return undefined;
    if (owner?.kind !== 'avatar') return scene.pointer.findWalkTile(point, this.#findReached(owner));
    return this.#isWalkedUnder(owner.roomIndex)
      ? scene.pointer.findWalkTile(point, undefined)
      : this.#findAvatarTile(owner);
  };

  readonly findMarkedTile = (point: Point, owner: SpriteOwner | undefined): Tile | undefined =>
    this.findWalkTile(point, owner) ?? this.findWalkTile(point, undefined);

  readonly click = (touched: SpriteOwner | undefined): void => {
    const owner = this.#findReached(touched);
    this.#choose(owner);
    if (owner && owner.kind !== 'avatar') this.#press(owner);
  };

  openOverlap(point: Point, place: ScreenPoint): Promise<void> {
    return this.#sources.selection.openOverlap(this.#loadOverlap(point, place));
  }

  closeOverlap(): void {
    this.#sources.selection.closeOverlap();
  }

  readonly clickAvatar = (roomIndex: number): void => this.#choose({ kind: 'avatar', roomIndex });

  async #loadOverlap(point: Point, place: ScreenPoint): Promise<Overlap | undefined> {
    const { listSpriteOwners } = await import('@volt/scene/list-sprite-owners.ts');
    const holders = listSpriteOwners(this.#sources.scene.layers, point, OVERLAP_DISTANCE)
      .filter((owner) => this.#findSelectable(owner))
      .map(identifyHolder);
    return holders.length > 0 ? { ...place, holders } : undefined;
  }

  #choose(owner: SpriteOwner | undefined): void {
    const { session, wiredRoom } = this.#sources;
    const { clicks } = wiredRoom;
    session.clicks.closeMenu();
    const clicked = owner?.kind === 'avatar' && clicks.isAnswered ? owner : undefined;
    this.#awaited = this.#hasOpenMenu(owner) ? undefined : clicked;
    this.#select(this.#awaited ? undefined : owner);
    if (clicked) session.clicks.clickAvatar(clicked.roomIndex);
  }

  #hasOpenMenu(owner: SpriteOwner | undefined): boolean {
    const { selection } = this.#sources;
    const avatar = selection.avatar();
    const isSamePlayer = owner?.kind === 'avatar' && avatar?.kind === 'player' && avatar.roomIndex === owner.roomIndex;
    return isSamePlayer && selection.isMenuOpen();
  }

  #findAvatarTile(owner: Extract<SpriteOwner, { kind: 'avatar' }>): Tile | undefined {
    const { room, wiredRoom } = this.#sources;
    if (wiredRoom.clicks.rules.avatars === 'walkBehind') return findTileBehind(room, owner.roomIndex);
    return this.isPassedThrough(owner) ? room.avatars.get(owner.roomIndex)?.position : undefined;
  }

  #isClickedThrough(roomIndex: number): boolean {
    const { isClickThrough, room } = this.#sources;
    return isClickThrough() && room.avatars.get(roomIndex)?.kind === 'player';
  }

  #isPassedByRules(owner: SpriteOwner): boolean {
    const { cinematic, clicks } = this.#sources.wiredRoom;
    const { avatars, furniture } = clicks.rules;
    if (owner.kind === 'avatar') {
      const isUnclickable = avatars === 'passThrough' || cinematic.rules?.canClickAvatars === false;
      return isUnclickable || this.#isClickedThrough(owner.roomIndex);
    }
    return (furniture === 'passThrough' && owner.kind === 'floor') || cinematic.rules?.canClickFurniture === false;
  }

  #isSpectating(): boolean {
    return this.#sources.room.visit.phase === 'spectating';
  }

  #isWalkedUnder(roomIndex: number): boolean {
    const { isInTeamGame, rules } = this.#sources.wiredRoom.clicks;
    return (isInTeamGame && rules.avatars === 'usual') || this.#isClickedThrough(roomIndex);
  }

  #findReached(owner: SpriteOwner | undefined): SpriteOwner | undefined {
    return owner && this.isPassedThrough(owner) ? undefined : owner;
  }

  #findSelectable(owner: SpriteOwner | undefined): SpriteOwner | undefined {
    const isInTeamGame = owner?.kind === 'avatar' && this.#sources.wiredRoom.clicks.isInTeamGame;
    return isInTeamGame || this.#isSpectating() ? undefined : owner;
  }

  #select(touched: SpriteOwner | undefined): void {
    const { player, room, selection, session } = this.#sources;
    const owner = this.#findSelectable(touched);
    if (this.#hasOpenMenu(owner)) selection.closeMenu();
    else selection.select(owner);
    const avatar = owner?.kind === 'avatar' ? room.avatars.get(owner.roomIndex) : undefined;
    const isOther = avatar && !(avatar.kind === 'player' && avatar.accountId === player.details?.id);
    if (isOther) session.avatar.turnTo(avatar.position);
  }

  #press(furniture: TouchedFurniture): void {
    const { session, user } = this.#sources;
    session.clicks.clickFurniture(furniture);
    user.press(furniture);
  }

  #readAnswer(): void {
    const { wiredRoom } = this.#sources;
    const { answer, menu } = wiredRoom.clicks;
    if (!answer || answer.roomIndex !== this.#awaited?.roomIndex) return;
    if (answer.canSelect && !menu) this.#select(this.#awaited);
    this.#awaited = undefined;
  }
}
