import type { Avatar, AvatarPlacement } from './avatar.ts';
import { BlockList } from './block-list.ts';
import { type EntryTile, FloorPlan } from './floor-plan.ts';
import type { FloorFurniture, FurnitureReference, WallFurniture } from './furniture.ts';
import { FurnitureOwners } from './furniture-owners.ts';
import { concealAreas, type HiddenArea } from './hidden-area.ts';
import {
  type AvatarAct,
  DEFAULT_APPEARANCE,
  NO_VISIT,
  type PlacementRefusal,
  type RoomAppearance,
  type RoomChange,
  type RoomPolicies,
  type RoomRefusal,
  type RoomVisit,
  type Speech,
  STRICT_POLICIES,
} from './room-change.ts';
import { RoomAvatars } from './room-avatars.ts';
import { StackingMap } from './stacking-map.ts';
import { Subscribable } from './subscribable.ts';
import { addVisitorAtDoor } from './visitors-at-door.ts';

export class Room extends Subscribable<[RoomChange]> {
  #visit = NO_VISIT;
  #floorPlan = new FloorPlan('');
  readonly #hiddenAreas = new Map<number, HiddenArea>();
  #stackingMap = new StackingMap(0, []);
  #appearance = DEFAULT_APPEARANCE;
  #entryTile: EntryTile | undefined;
  #rightsLevel = 0;
  #policies = STRICT_POLICIES;
  #visitorsAtDoor: readonly string[] = [];
  #wallStepsPerTile = 0;
  readonly #floorFurniture = new Map<number, FloorFurniture>();
  readonly #wallFurniture = new Map<number, WallFurniture>();
  readonly blockList = new BlockList();
  readonly #avatars = new RoomAvatars(this.blockList, (roomIndex) => this.announce({ kind: 'avatar', roomIndex }));
  readonly furnitureOwners = new FurnitureOwners();

  get visit(): RoomVisit {
    return this.#visit;
  }

  get floorPlan(): FloorPlan {
    return this.#floorPlan;
  }

  get shownFloor(): FloorPlan {
    return concealAreas(this.#floorPlan, this.#hiddenAreas.values());
  }

  get stackingMap(): StackingMap {
    return this.#stackingMap;
  }

  get entryTile(): EntryTile | undefined {
    return this.#entryTile;
  }

  get rightsLevel(): number {
    return this.#rightsLevel;
  }

  get canBuild(): boolean {
    return this.#rightsLevel > 0;
  }

  get policies(): RoomPolicies {
    return this.#policies;
  }

  get visitorsAtDoor(): readonly string[] {
    return this.#visitorsAtDoor;
  }

  get wallStepsPerTile(): number {
    return this.#wallStepsPerTile;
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
    this.#floorPlan = new FloorPlan('');
    this.#hiddenAreas.clear();
    this.#stackingMap = new StackingMap(0, []);
    this.#appearance = DEFAULT_APPEARANCE;
    this.#entryTile = undefined;
    this.#rightsLevel = 0;
    this.#policies = STRICT_POLICIES;
    this.#visitorsAtDoor = [];
    this.#floorFurniture.clear();
    this.#wallFurniture.clear();
    this.#avatars.clear();
    this.furnitureOwners.forget();
    this.announce({ kind: 'cleared' });
  }

  startEntry(roomId: number, hasTriedPassword = false): void {
    const details = roomId === this.#visit.roomId ? this.#visit.details : undefined;
    this.clear();
    this.#changeVisit({ phase: 'entering', roomId, details, refusal: undefined, hasTriedPassword });
  }

  waitAtDoor(): void {
    this.#changeVisit({ ...this.#visit, phase: 'waitingAtDoor' });
  }

  refuseEntry(refusal: RoomRefusal): void {
    this.#changeVisit({ ...this.#visit, phase: 'outside', refusal });
  }

  readonly forgetRefusal = (): void => this.#changeVisit({ ...this.#visit, refusal: undefined });

  finishEntry(): void {
    this.#changeVisit({ ...this.#visit, phase: 'inside' });
  }

  leave(): void {
    this.clear();
    this.#changeVisit({ ...this.#visit, phase: 'outside' });
  }

  markEntryTile(entryTile: EntryTile): void {
    this.#entryTile = entryTile;
  }

  buildFloor(floorPlan: FloorPlan, wallStepsPerTile: number): void {
    this.#wallStepsPerTile = wallStepsPerTile;
    this.#floorPlan = floorPlan;
    this.announce({ kind: 'floorPlan' });
  }

  hideArea(furnitureId: number, area: HiddenArea | undefined): void {
    if (area) this.#hiddenAreas.set(furnitureId, area);
    else this.#hiddenAreas.delete(furnitureId);
    this.announce({ kind: 'surfaces' });
  }

  grantRights(rightsLevel: number): void {
    this.#rightsLevel = rightsLevel;
    this.announce({ kind: 'rights' });
  }

  describe(details: RoomVisit['details']): void {
    this.#changeVisit({ ...this.#visit, details });
  }

  applyPolicies(policies: Partial<RoomPolicies>): void {
    this.#policies = { ...this.#policies, ...policies };
    this.announce({ kind: 'policies' });
  }

  hearDoorbell(playerName: string): void {
    this.#changeVisitors(addVisitorAtDoor(this.#visitorsAtDoor, playerName));
  }

  forgetVisitor(playerName: string): void {
    this.#changeVisitors(this.#visitorsAtDoor.filter((visitor) => visitor !== playerName));
  }

  refusePlacement(reason: PlacementRefusal): void {
    this.announce({ kind: 'placementRefused', reason });
  }

  receiveStackingMap(stackingMap: StackingMap): void {
    this.#stackingMap = stackingMap;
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

  #changeVisitors(visitorsAtDoor: readonly string[]): void {
    this.#visitorsAtDoor = visitorsAtDoor;
    this.announce({ kind: 'visitors' });
  }

  #changeVisit(visit: RoomVisit): void {
    this.#visit = visit;
    this.announce({ kind: 'visit' });
  }
}
