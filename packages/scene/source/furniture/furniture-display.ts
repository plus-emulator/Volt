import type { FurnitureReference, Tile } from '@volt/world';
import type { FrameBudget } from '../frame-budget.ts';
import { type Bounds, measureBounds } from '../measure-bounds.ts';
import { outline } from '../outline.ts';
import type { Point } from '../projection.ts';
import type { Sprite } from '../sprite.ts';
import { ChangeTimetable } from './change-timetable.ts';
import type { PositionedFurniture } from './compose-furniture.ts';
import { findSeatTile, measureSeatHeight } from './find-seat-tile.ts';
import { planAnimations } from './animation-queue.ts';
import type { FurnitureArt } from './furniture-art.ts';
import { FurnitureQueue } from './furniture-queue.ts';
import { type FurnitureLookLoader, type FurnitureModel, isSameModel, type PictureLoader } from './look-loader.ts';
import { NewArtCounter } from './new-art-counter.ts';
import { type FurnitureLook, type LookedFurniture, type PlacedFurniture, playFurniture } from './play-furniture.ts';

interface FurniturePreview {
  readonly id: number;
  readonly furniture: PositionedFurniture | undefined;
}

export interface RedrawnFurniture {
  readonly kind: FurnitureReference['kind'];
  readonly placed: PlacedFurniture;
  readonly previousSprites: readonly Sprite[];
}

export interface FurnitureChange {
  readonly hasNewFurniture: boolean;
  readonly hasLostFurniture: boolean;
  readonly redrawnFurniture: readonly RedrawnFurniture[];
}

interface DisplayOptions {
  readonly kind: FurnitureReference['kind'];
  readonly findFurniture: (id: number) => PositionedFurniture | undefined;
  readonly loadLook: FurnitureLookLoader;
  readonly loadPicture: PictureLoader;
  readonly onChange: () => void;
  readonly onStateChange: (furniture: PositionedFurniture, art: FurnitureArt) => void;
}

const PREVIEW_OPACITY = 0.5;
const HALF_VISIBLE = 0.5;

export class FurnitureDisplay {
  readonly #options: DisplayOptions;
  readonly #placedFurniture = new Map<number, PlacedFurniture>();
  readonly #queue = new FurnitureQueue();
  readonly #newFurniture = new Map<number, RedrawnFurniture>();
  readonly #timetable = new ChangeTimetable();
  readonly #newArt = new NewArtCounter();
  #preview: FurniturePreview | undefined;
  #hasLostFurniture = false;

  constructor(options: DisplayOptions) {
    this.#options = options;
  }

  get placedCount(): number {
    return this.#placedFurniture.size;
  }

  get placedFurniture(): IteratorObject<PlacedFurniture> {
    return this.#placedFurniture.values();
  }

  get nextChangeAt(): number {
    return this.#hasLostFurniture || !this.#queue.isEmpty ? 0 : this.#timetable.nextChangeAt;
  }

  loadLook(model: FurnitureModel): Promise<FurnitureLook | undefined> {
    return this.#options.loadLook(this.#options.kind, model);
  }

  clear(): void {
    this.#queue.clear();
    this.#newFurniture.clear();
    this.#newArt.forget();
    this.#placedFurniture.clear();
    this.#loseFurniture();
  }

  async follow(id: number): Promise<void> {
    const requested = this.#findFurniture(id);
    if (!requested) {
      this.#queue.delete(id);
      this.#newFurniture.delete(id);
      if (this.#placedFurniture.delete(id)) this.#loseFurniture();
      return;
    }
    const look = await this.loadLook(requested);
    const furniture = this.#findFurniture(id);
    if (!look || !furniture || !isSameModel(furniture, requested)) return;
    this.#place(furniture, look);
    await this.#hangPicture(furniture, look.art);
  }

  showPreview(preview: FurniturePreview | undefined): void {
    const previousId = this.#preview?.id;
    this.#preview = preview;
    if (previousId !== undefined && previousId !== preview?.id) void this.follow(previousId);
    if (preview) void this.follow(preview.id);
  }

  findArt(id: number): FurnitureArt | undefined {
    return this.#find(id)?.look.art;
  }

  findPoint(id: number): Point | undefined {
    const sprite = this.#placedFurniture.get(id)?.sprites[0];
    return sprite && { x: sprite.x, y: sprite.y };
  }

  findTop(id: number): Point | undefined {
    const placed = this.#placedFurniture.get(id);
    const sprite = placed?.sprites[0];
    if (!sprite) return undefined;
    const { left, right, top } = outline(placed.sprites, placed.furniture.position, HALF_VISIBLE);
    return { x: sprite.x + (left + right) / 2, y: sprite.y + top };
  }

  findBounds(id: number): Bounds | undefined {
    return measureBounds(this.#placedFurniture.get(id)?.sprites ?? []);
  }

  findSeatTile(id: number, point: Point): Tile | undefined {
    const placed = this.#find(id);
    if (!placed?.look.posture) return undefined;
    const { art, posture } = placed.look;
    return findSeatTile(placed.furniture, { size: art.size, posture }, point);
  }

  findSeatHeight(id: number): number | undefined {
    const placed = this.#find(id);
    if (!placed?.look.posture) return undefined;
    const { art, posture } = placed.look;
    return measureSeatHeight(placed.furniture, { size: art.size, posture });
  }

  composeChanged(now: number): boolean {
    const { hasChanged } = this.#queue;
    for (const changed of this.#queue.takeChanged()) this.#compose(changed, now);
    return hasChanged;
  }

  composeAdded(now: number, { hasTimeLeft, mostNewPixels }: FrameBudget): boolean {
    if (mostNewPixels <= 0) return true;
    let pixelCount = 0;
    for (const added of this.#queue.takeAdded()) {
      pixelCount += this.#newArt.countPixels(added.look.art, this.#compose(added, now));
      if (!hasTimeLeft()) return false;
      if (pixelCount > mostNewPixels) return true;
    }
    return true;
  }

  update(now: number): FurnitureChange {
    const redrawnFurniture = [...this.#newFurniture.values(), ...this.#playAnimations(now)];
    const change = {
      hasNewFurniture: this.#newFurniture.size > 0,
      hasLostFurniture: this.#hasLostFurniture,
      redrawnFurniture,
    };
    this.#newFurniture.clear();
    this.#hasLostFurniture = false;
    if (change.hasNewFurniture || this.#timetable.nextChangeAt <= now) {
      this.#timetable.plan((id) => this.#placedFurniture.get(id)?.nextChangeAt);
    }
    return change;
  }

  #compose(looked: LookedFurniture, now: number): readonly Sprite[] {
    const { id } = looked.furniture;
    const { previousSprites } = this.#newFurniture.get(id) ?? {};
    const redrawn = this.#redraw(looked, now);
    this.#newFurniture.set(id, previousSprites ? { ...redrawn, previousSprites } : redrawn);
    this.#timetable.add(id);
    return redrawn.placed.sprites;
  }

  #playAnimations(now: number): readonly RedrawnFurniture[] {
    if (this.#timetable.nextChangeAt > now) return [];
    const redrawnFurniture: RedrawnFurniture[] = [];
    for (const id of this.#timetable.changingIds) {
      const placed = this.#newFurniture.has(id) ? undefined : this.#placedFurniture.get(id);
      if (placed && placed.nextChangeAt <= now) redrawnFurniture.push(this.#redraw(placed, now, placed.sprites));
    }
    return redrawnFurniture;
  }

  #redraw(looked: LookedFurniture, now: number, shownSprites: readonly Sprite[] = []): RedrawnFurniture {
    const { kind } = this.#options;
    const { id } = looked.furniture;
    const previousSprites = this.#placedFurniture.get(id)?.sprites ?? [];
    const opacity = this.#preview?.id === id ? PREVIEW_OPACITY : 1;
    const placed = playFurniture(looked, { kind, now, opacity, shownSprites });
    this.#placedFurniture.set(id, placed);
    return { kind, placed, previousSprites };
  }

  #find(id: number): LookedFurniture | undefined {
    return this.#queue.find(id) ?? this.#placedFurniture.get(id);
  }

  #findFurniture(id: number): PositionedFurniture | undefined {
    return this.#preview?.id === id ? this.#preview.furniture : this.#options.findFurniture(id);
  }

  #place(furniture: PositionedFurniture, look: FurnitureLook): void {
    const previous = this.#find(furniture.id);
    const isSameState =
      previous?.furniture.state === furniture.state && previous.furniture.rolledAt === furniture.rolledAt;
    this.#draw({
      furniture,
      look,
      picture: previous?.picture,
      animations: isSameState ? previous.animations : planAnimations(look.art, furniture, previous?.furniture),
      animationStart: isSameState ? previous.animationStart : undefined,
    });
    this.#compareState(previous?.furniture.state, furniture, look.art);
  }

  #compareState(previousState: string | undefined, furniture: PositionedFurniture, art: FurnitureArt): void {
    const isChanged = previousState !== undefined && previousState !== furniture.state;
    if (isChanged) this.#options.onStateChange(furniture, art);
  }

  async #hangPicture(furniture: PositionedFurniture, art: FurnitureArt): Promise<void> {
    const loading = this.#options.loadPicture(art, furniture);
    if (!loading && !this.#find(furniture.id)?.picture) return;
    const picture = await loading;
    const placed = this.#find(furniture.id);
    if (placed?.furniture !== furniture) return;
    this.#draw({ ...placed, picture });
  }

  #draw(looked: LookedFurniture): void {
    if (this.#placedFurniture.has(looked.furniture.id)) this.#queue.change(looked);
    else this.#queue.add(looked);
    this.#options.onChange();
  }

  #loseFurniture(): void {
    this.#hasLostFurniture = true;
    this.#options.onChange();
  }
}
