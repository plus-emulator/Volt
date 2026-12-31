import { type FurnitureReference, isMoving, locate, type Posture, type Tile } from '@volt/world';
import { alignToPose, findFrameStart, readClockFrame } from '../animation-clock.ts';
import { type Bounds, measureBounds } from '../measure-bounds.ts';
import { outline } from '../outline.ts';
import type { Point } from '../projection.ts';
import type { Sprite } from '../sprite.ts';
import { findNextFloat } from './chest-contents.ts';
import { composeFurniture, type PositionedFurniture } from './compose-furniture.ts';
import { findSeatTile, measureSeatHeight } from './find-seat-tile.ts';
import { findPlayingAnimation, listCurrentAnimations, planAnimations } from './animation-queue.ts';
import type { FurnitureArt } from './furniture-art.ts';
import type { LayerPicture } from './layer-picture.ts';

export interface FurnitureLook {
  readonly art: FurnitureArt;
  readonly colorNumber: number;
  readonly posture: Posture | undefined;
}

interface FurniturePreview {
  readonly id: number;
  readonly furniture: PositionedFurniture | undefined;
}

export interface PlacedFurniture {
  readonly furniture: PositionedFurniture;
  readonly look: FurnitureLook;
  readonly picture: LayerPicture | undefined;
  readonly animations: readonly number[];
  readonly animationStart: number | undefined;
  readonly sprites: readonly Sprite[];
  readonly nextChangeAt: number;
}

export interface RedrawnFurniture {
  readonly kind: FurnitureReference['kind'];
  readonly placed: PlacedFurniture;
  readonly previousSprites: readonly Sprite[];
}

type FurnitureModel = Pick<PositionedFurniture, 'typeId' | 'state'>;

export type FurnitureLookLoader = (
  kind: FurnitureReference['kind'],
  model: FurnitureModel,
) => Promise<FurnitureLook | undefined>;

export type PictureLoader = (
  art: FurnitureArt,
  furniture: PositionedFurniture,
) => Promise<LayerPicture | undefined> | undefined;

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

const isSameModel = (first: FurnitureModel, second: FurnitureModel): boolean =>
  first.typeId === second.typeId && first.state === second.state;

export class FurnitureDisplay {
  readonly #options: DisplayOptions;
  readonly #placedFurniture = new Map<number, PlacedFurniture>();
  readonly #changingIds = new Set<number>();
  #preview: FurniturePreview | undefined;
  #nextChangeAt = Number.POSITIVE_INFINITY;

  constructor(options: DisplayOptions) {
    this.#options = options;
  }

  get placedFurniture(): IteratorObject<PlacedFurniture> {
    return this.#placedFurniture.values();
  }

  get nextChangeAt(): number {
    return this.#nextChangeAt;
  }

  loadLook(model: FurnitureModel): Promise<FurnitureLook | undefined> {
    return this.#options.loadLook(this.#options.kind, model);
  }

  clear(): void {
    this.#placedFurniture.clear();
    this.#options.onChange();
  }

  async follow(id: number): Promise<void> {
    const requested = this.#findFurniture(id);
    if (!requested) {
      if (this.#placedFurniture.delete(id)) this.#options.onChange();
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
    return this.#placedFurniture.get(id)?.look.art;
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
    const placed = this.#placedFurniture.get(id);
    if (!placed?.look.posture) return undefined;
    const { art, posture } = placed.look;
    return findSeatTile(placed.furniture, { size: art.size, posture }, point);
  }

  findSeatHeight(id: number): number | undefined {
    const placed = this.#placedFurniture.get(id);
    if (!placed?.look.posture) return undefined;
    const { art, posture } = placed.look;
    return measureSeatHeight(placed.furniture, { size: art.size, posture });
  }

  update(now: number): readonly RedrawnFurniture[] {
    if (this.#nextChangeAt > now) return [];
    this.#nextChangeAt = Number.POSITIVE_INFINITY;
    const redrawnFurniture: RedrawnFurniture[] = [];
    for (const id of this.#changingIds) {
      const previous = this.#placedFurniture.get(id);
      if (previous && previous.nextChangeAt <= now) redrawnFurniture.push(this.#redraw(previous, now));
      this.#awaitChange(id);
    }
    return redrawnFurniture;
  }

  #redraw(previous: PlacedFurniture, now: number): RedrawnFurniture {
    const placed = this.#compose(previous, now);
    this.#placedFurniture.set(placed.furniture.id, placed);
    return { kind: this.#options.kind, placed, previousSprites: previous.sprites };
  }

  #awaitChange(id: number): void {
    const { nextChangeAt } = this.#placedFurniture.get(id) ?? { nextChangeAt: Number.POSITIVE_INFINITY };
    this.#nextChangeAt = Math.min(this.#nextChangeAt, nextChangeAt);
    if (nextChangeAt === Number.POSITIVE_INFINITY) this.#changingIds.delete(id);
  }

  #findFurniture(id: number): PositionedFurniture | undefined {
    return this.#preview?.id === id ? this.#preview.furniture : this.#options.findFurniture(id);
  }

  #place(furniture: PositionedFurniture, look: FurnitureLook): void {
    const previous = this.#placedFurniture.get(furniture.id);
    const isSameState =
      previous?.furniture.state === furniture.state && previous.furniture.rolledAt === furniture.rolledAt;
    this.#placedFurniture.set(furniture.id, {
      furniture,
      look,
      picture: previous?.picture,
      animations: isSameState ? previous.animations : planAnimations(look.art, furniture, previous?.furniture),
      animationStart: isSameState ? previous.animationStart : undefined,
      sprites: [],
      nextChangeAt: 0,
    });
    this.#startDrawing(furniture.id);
    this.#compareState(previous?.furniture.state, furniture, look.art);
  }

  #compareState(previousState: string | undefined, furniture: PositionedFurniture, art: FurnitureArt): void {
    const isChanged = previousState !== undefined && previousState !== furniture.state;
    if (isChanged) this.#options.onStateChange(furniture, art);
  }

  async #hangPicture(furniture: PositionedFurniture, art: FurnitureArt): Promise<void> {
    const loading = this.#options.loadPicture(art, furniture);
    if (!loading && !this.#placedFurniture.get(furniture.id)?.picture) return;
    const picture = await loading;
    const placed = this.#placedFurniture.get(furniture.id);
    if (placed?.furniture !== furniture) return;
    this.#placedFurniture.set(furniture.id, { ...placed, picture, sprites: [], nextChangeAt: 0 });
    this.#startDrawing(furniture.id);
  }

  #startDrawing(id: number): void {
    this.#changingIds.add(id);
    this.#nextChangeAt = 0;
    this.#options.onChange();
  }

  #compose(placed: PlacedFurniture, now: number): PlacedFurniture {
    const { animations, animationStart, furniture, look, picture, sprites } = placed;
    const clockFrame = readClockFrame(now);
    const startFrame = animationStart ?? alignToPose(clockFrame);
    const elapsedFrames = clockFrame - startFrame;
    const queue = listCurrentAnimations(furniture, animations, elapsedFrames);
    const playing = findPlayingAnimation(look.art, queue, elapsedFrames);
    const shownFurniture = { ...furniture, position: locate(furniture, now) };
    const nextFrame = Math.min(playing.nextChange, findNextFloat(look.art, picture, elapsedFrames));
    const opacity = this.#preview?.id === furniture.id ? PREVIEW_OPACITY : 1;
    return {
      ...placed,
      animationStart: startFrame,
      sprites: composeFurniture(
        {
          kind: this.#options.kind,
          furniture: shownFurniture,
          ...look,
          picture,
          animation: playing.animation,
          elapsedFrames: playing.elapsedFrames,
          opacity,
        },
        furniture.step ? [] : sprites,
      ),
      nextChangeAt: isMoving(furniture, now) ? now : findFrameStart(startFrame + nextFrame),
    };
  }
}
