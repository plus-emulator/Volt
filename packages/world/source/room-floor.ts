import { type Doorway, findDoorway } from './find-doorway.ts';
import { type EntryTile, FloorPlan } from './floor-plan.ts';
import { concealAreas, type HiddenArea } from './hidden-area.ts';
import { StackingMap } from './stacking-map.ts';

export class RoomFloor {
  #plan = new FloorPlan('');
  #entryTile: EntryTile | undefined;
  #doorway: Doorway | undefined;
  #wallStepsPerTile = 0;
  stackingMap = new StackingMap(0, []);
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

  get wallStepsPerTile(): number {
    return this.#wallStepsPerTile;
  }

  build(plan: FloorPlan, wallStepsPerTile: number): void {
    this.#plan = plan;
    this.#wallStepsPerTile = wallStepsPerTile;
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
    this.build(new FloorPlan(''), 0);
    this.stackingMap = new StackingMap(0, []);
  }

  #locateDoorway(): void {
    this.#doorway = this.#entryTile && findDoorway(this.#plan, this.#entryTile);
  }
}
