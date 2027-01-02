import type { Avatar, AvatarPlacement } from './avatar.ts';
import { BlockList } from './block-list.ts';
import type { Doorway } from './find-doorway.ts';
import type { EntryTile, FloorPlan } from './floor-plan.ts';
import type { FloorFurniture, FurnitureReference, WallFurniture } from './furniture.ts';
import { FurnitureOwners } from './furniture-owners.ts';
import type { HiddenArea } from './hidden-area.ts';
import {
  type AvatarAct,
  DEFAULT_APPEARANCE,
  type RoomAppearance,
  type RoomChange,
  type RoomPolicies,
  type RoomRefusal,
  type RoomVisit,
  type Speech,
  STRICT_POLICIES,
} from './room-change.ts';
import { RoomAvatars } from './room-avatars.ts';
import { RoomFloor } from './room-floor.ts';
import { OwnSpace } from './own-space.ts';
import { NO_VISIT, placeInQueue, startVisit } from './room-visit.ts';
import type { StackingMap } from './stacking-map.ts';
import { Subscribable } from './subscribable.ts';
import { VisitorsAtDoor } from './visitors-at-door.ts';

export class Room extends Subscribable<[RoomChange]> {
  #visit = NO_VISIT;
  readonly #floor = new RoomFloor();
  #appearance = DEFAULT_APPEARANCE;
  #rightsLevel = 0;
  #isPlayTest = false;
  #policies = STRICT_POLICIES;
  readonly #floorFurniture = new Map<number, FloorFurniture>();
  readonly #wallFurniture = new Map<number, WallFurniture>();
  readonly blockList = new BlockList();
  readonly visitorsAtDoor = new VisitorsAtDoor();
  readonly #avatars = new RoomAvatars(this.blockList, (roomIndex) => this.announce({ kind: 'avatar', roomIndex }));
  readonly furnitureOwners = new FurnitureOwners();
  readonly ownSpace = new OwnSpace(this);

  get visit(): RoomVisit {
    return this.#visit;
  }

  get floorPlan(): FloorPlan {
    return this.#floor.plan;
  }

  get shownFloor(): FloorPlan {
    return this.#floor.shownPlan;
  }

  get stackingMap(): StackingMap {
    return this.#floor.stackingMap;
  }

  get entryTile(): EntryTile | undefined {
    return this.#floor.entryTile;
  }

  get doorway(): Doorway | undefined {
    return this.#floor.doorway;
  }

  get rightsLevel(): number {
    return this.#rightsLevel;
  }

  get canBuild(): boolean {
    return this.#rightsLevel > 0 && !this.#isPlayTest;
  }

  get isPlayTest(): boolean {
    return this.#isPlayTest;
  }

  get policies(): RoomPolicies {
    return this.#policies;
  }

  get wallStepsPerTile(): number {
    return this.#floor.wallStepsPerTile;
  }

  get appearance(): RoomAppearance {
    return this.#appearance;
  }

  get floorFurniture(): ReadonlyMap<number, FloorFurniture> {
    return this.#floorFurniture;
  }

  get wallFurniture(): ReadonlyMap<number, WallFurniture> {
    return this.#wallFurniture;
  }

  findFurniture({ id, kind }: FurnitureReference): FloorFurniture | WallFurniture | undefined {
    return kind === 'floor' ? this.#floorFurniture.get(id) : this.#wallFurniture.get(id);
  }

  get avatars(): ReadonlyMap<number, Avatar> {
    return this.#avatars.byRoomIndex;
  }

  clear(): void {
    this.#floor.clear();
    this.#appearance = DEFAULT_APPEARANCE;
    this.#rightsLevel = 0;
    this.#policies = STRICT_POLICIES;
    this.visitorsAtDoor.clear();
    this.#floorFurniture.clear();
    this.#wallFurniture.clear();
    this.#avatars.clear();
    this.furnitureOwners.forget();
    this.announce({ kind: 'cleared' });
  }

  startEntry(roomId: number, hasTriedPassword = false): void {
    this.clear();
    this.#changeVisit(startVisit(this.#visit, roomId, hasTriedPassword));
  }

  standInQueue(queue: RoomVisit['queue']): void {
    this.#changeVisit(placeInQueue(this.#visit, queue));
  }

  startWatching(): void {
    this.clear();
    this.#changeVisit({ ...this.#visit, phase: 'spectating' });
  }

  waitAtDoor(): void {
    this.#changeVisit({ ...this.#visit, phase: 'waitingAtDoor' });
  }

  refuseEntry(refusal: RoomRefusal): void {
    this.#changeVisit({ ...this.#visit, phase: 'outside', queue: undefined, refusal });
  }

  forgetRefusal(): void {
    this.#changeVisit({ ...this.#visit, refusal: undefined });
  }

  finishEntry(): void {
    if (this.#visit.phase !== 'spectating') this.#changeVisit({ ...this.#visit, phase: 'inside' });
  }

  leave(): void {
    this.clear();
    this.#changeVisit({ ...this.#visit, phase: 'outside', queue: undefined });
  }

  markEntryTile(entryTile: EntryTile): void {
    this.#floor.markEntryTile(entryTile);
  }

  buildFloor(floorPlan: FloorPlan, wallStepsPerTile: number): void {
    this.#floor.build(floorPlan, wallStepsPerTile);
    this.announce({ kind: 'floorPlan' });
  }

  hideArea(furnitureId: number, area: HiddenArea | undefined): void {
    this.#floor.hideArea(furnitureId, area);
    this.announce({ kind: 'surfaces' });
  }

  grantRights(rightsLevel: number): void {
    this.#rightsLevel = rightsLevel;
    this.announce({ kind: 'rights' });
  }

  followPlayTest(isPlayTest: boolean): void {
    if (isPlayTest === this.#isPlayTest) return;
    this.#isPlayTest = isPlayTest;
    this.announce({ kind: 'rights' });
  }

  describe(details: RoomVisit['details']): void {
    this.#changeVisit({ ...this.#visit, details });
  }

  applyPolicies(policies: Partial<RoomPolicies>): void {
    this.#policies = { ...this.#policies, ...policies };
    this.announce({ kind: 'policies' });
  }

  receiveStackingMap(stackingMap: StackingMap): void {
    this.#floor.stackingMap = stackingMap;
  }

  decorate(appearance: Partial<RoomAppearance>): void {
    this.#appearance = { ...this.#appearance, ...appearance };
    this.announce({ kind: 'surfaces' });
  }

  placeFloorFurniture(furniture: FloorFurniture): void {
    this.#floorFurniture.set(furniture.id, furniture);
    this.announce({ kind: 'furniture', furniture: { kind: 'floor', id: furniture.id } });
  }

  changeFloorFurniture(id: number, change: Partial<FloorFurniture>): void {
    const furniture = this.#floorFurniture.get(id);
    if (furniture) this.placeFloorFurniture({ ...furniture, ...change });
  }

  placeWallFurniture(furniture: WallFurniture): void {
    this.#wallFurniture.set(furniture.id, furniture);
    this.announce({ kind: 'furniture', furniture: { kind: 'wall', id: furniture.id } });
  }

  removeFurniture(furniture: FurnitureReference, pickerId?: number): void {
    if (!this.findFurniture(furniture)) return;
    if (pickerId !== undefined) this.announce({ kind: 'pickedUp', furniture, playerId: pickerId });
    (furniture.kind === 'floor' ? this.#floorFurniture : this.#wallFurniture).delete(furniture.id);
    this.announce({ kind: 'furniture', furniture });
  }

  recognizePlayer(accountId: number): void {
    this.#avatars.recognize(accountId);
    this.ownSpace.recognize(accountId);
  }

  addAvatar(avatar: Avatar): void {
    this.#avatars.place(avatar);
  }

  changeAvatar(roomIndex: number, change: AvatarPlacement | Partial<Avatar>): void {
    this.#avatars.change(roomIndex, change);
  }

  removeAvatar(roomIndex: number): void {
    this.#avatars.remove(roomIndex);
  }

  perform(act: AvatarAct): void {
    if (!this.avatars.get(act.roomIndex)?.isBlocked) this.announce(act);
  }

  speak(roomIndex: number, speech: Omit<Speech, 'speaker'>): void {
    const speaker = this.avatars.get(roomIndex);
    if (speaker && !speaker.isBlocked) this.announce({ kind: 'speech', speech: { ...speech, speaker } });
  }

  #changeVisit(visit: RoomVisit): void {
    this.#visit = visit;
    this.announce({ kind: 'visit' });
  }
}
