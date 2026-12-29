import { type FurnitureReference, type GroupLook, isMoving, locate, type Posture, type Tile } from '@volt/world';
import { alignToPose, findFrameStart, readClockFrame } from '../animation-clock.ts';
import type { Point } from '../projection.ts';
import type { Sprite, SpriteImage } from '../sprite.ts';
import { composeFurniture, type PositionedFurniture } from './compose-furniture.ts';
import { findSeatTile } from './find-seat-tile.ts';
import { chooseAnimationNumber, findNextChange } from './furniture-animation.ts';
import type { FurnitureArt } from './furniture-art.ts';

export interface FurnitureLook {
  readonly art: FurnitureArt;
  readonly colorNumber: number;
  readonly posture: Posture | undefined;
  readonly groupBadge: SpriteImage | undefined;
}

interface FurniturePreview {
  readonly id: number;
  readonly furniture: PositionedFurniture | undefined;
}

export interface PlacedFurniture {
  readonly furniture: PositionedFurniture;
  readonly look: FurnitureLook;
  readonly animationStart: number | undefined;
  readonly sprites: readonly Sprite[];
  readonly nextChangeAt: number;
}

interface FurnitureModel extends Pick<PositionedFurniture, 'typeId' | 'state'> {
  readonly groupLook?: GroupLook | undefined;
}

export type FurnitureLookLoader = (
  kind: FurnitureReference['kind'],
  model: FurnitureModel,
) => Promise<FurnitureLook | undefined>;

interface DisplayOptions {
  readonly kind: FurnitureReference['kind'];
  readonly findFurniture: (id: number) => PositionedFurniture | undefined;
  readonly loadLook: FurnitureLookLoader;
  readonly onChange: () => void;
}

const PREVIEW_OPACITY = 0.5;

export class FurnitureDisplay {
  readonly #options: DisplayOptions;
  readonly #placedFurniture = new Map<number, PlacedFurniture>();
  #preview: FurniturePreview | undefined;

  constructor(options: DisplayOptions) {
    this.#options = options;
  }

  get sprites(): IteratorObject<Sprite> {
    return this.#placedFurniture.values().flatMap(({ sprites }) => sprites);
  }

  get placedFurniture(): IteratorObject<PlacedFurniture> {
    return this.#placedFurniture.values();
  }

  get nextChangeAt(): number {
    return this.#placedFurniture
      .values()
      .reduce((earliest, { nextChangeAt }) => Math.min(earliest, nextChangeAt), Number.POSITIVE_INFINITY);
  }

  loadLook(model: FurnitureModel): Promise<FurnitureLook | undefined> {
    return this.#options.loadLook(this.#options.kind, model);
  }

  clear(): void {
    this.#placedFurniture.clear();
  }

  async follow(id: number): Promise<void> {
    const requested = this.#findFurniture(id);
    if (!requested) {
      if (this.#placedFurniture.delete(id)) this.#options.onChange();
      return;
    }
    const look = await this.loadLook(requested);
    const furniture = this.#findFurniture(id);
    if (look && furniture?.typeId === requested.typeId) this.#place(furniture, look);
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

  findSeatTile(id: number, point: Point): Tile | undefined {
    const placed = this.#placedFurniture.get(id);
    if (!placed?.look.posture) return undefined;
    const { art, posture } = placed.look;
    return findSeatTile(placed.furniture, { size: art.size, posture }, point);
  }

  update(now: number): boolean {
    let hasChanged = false;
    for (const [id, placed] of this.#placedFurniture) {
      if (placed.nextChangeAt > now) continue;
      this.#placedFurniture.set(id, this.#compose(placed, now));
      hasChanged = true;
    }
    return hasChanged;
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
      animationStart: isSameState ? previous.animationStart : undefined,
      sprites: [],
      nextChangeAt: 0,
    });
    this.#options.onChange();
  }

  #compose({ animationStart, furniture, look }: PlacedFurniture, now: number): PlacedFurniture {
    const clockFrame = readClockFrame(now);
    const startFrame = animationStart ?? alignToPose(clockFrame);
    const elapsedFrames = clockFrame - startFrame;
    const animationNumber = chooseAnimationNumber(furniture, elapsedFrames);
    const animation = look.art.animations.get(animationNumber);
    const shownFurniture = { ...furniture, position: locate(furniture, now) };
    const opacity = this.#preview?.id === furniture.id ? PREVIEW_OPACITY : 1;
    return {
      furniture,
      look,
      animationStart: startFrame,
      sprites: composeFurniture({
        kind: this.#options.kind,
        furniture: shownFurniture,
        ...look,
        animation,
        elapsedFrames,
        opacity,
      }),
      nextChangeAt: isMoving(furniture, now)
        ? now
        : findFrameStart(startFrame + findNextChange(animation, elapsedFrames)),
    };
  }
}
