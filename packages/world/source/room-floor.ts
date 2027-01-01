import { type Doorway, findDoorway } from './find-doorway.ts';
import { type EntryTile, FloorPlan } from './floor-plan.ts';
import { concealAreas, type HiddenArea } from './hidden-area.ts';

export class RoomFloor {
  #plan = new FloorPlan('');
  #entryTile: EntryTile | undefined;
  #doorway: Doorway | undefined;
  readonly #hiddenAreas = new Map<number, HiddenArea>();

  get plan(): FloorPlan {
    return this.#plan;
  }

  get shownPlan(): FloorPlan {
    return concealAreas(this.#plan, this.#hiddenAreas.values());
  }

  get entryTile(): EntryTile | undefined {
    return this.#entryTile;
  }

  get doorway(): Doorway | undefined {
    return this.#doorway;
  }

  build(plan: FloorPlan): void {
    this.#plan = plan;
    this.#locateDoorway();
  }

  markEntryTile(entryTile: EntryTile | undefined): void {
    this.#entryTile = entryTile;
    this.#locateDoorway();
  }

  hideArea(furnitureId: number, area: HiddenArea | undefined): void {
    if (area) this.#hiddenAreas.set(furnitureId, area);
    else this.#hiddenAreas.delete(furnitureId);
  }

  clear(): void {
    this.#hiddenAreas.clear();
    this.markEntryTile(undefined);
    this.build(new FloorPlan(''));
  }

  #locateDoorway(): void {
    this.#doorway = this.#entryTile && findDoorway(this.#plan, this.#entryTile);
  }
}
