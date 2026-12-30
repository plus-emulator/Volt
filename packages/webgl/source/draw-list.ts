import type {
  Blend,
  DarkArea,
  Frame,
  HighlightColor,
  Lamp,
  LampLight,
  LightShape,
  SceneLayer,
  Sprite,
  SpriteImage,
  SpriteRun,
  Surface,
} from '@volt/scene';
import { projectPosition } from '@volt/scene';
import { ChangedRows, type RowRun } from './changed-rows.ts';
import { describePlane, describeShape, UNLIT } from './describe-shape.ts';
import type { FrameAtlas } from './frame-atlas.ts';
import { HALO_PIXELS, LIGHT_KINDS } from './light-kinds.ts';
import { mixTint, OPAQUE, packTint } from './pack-tint.ts';
import type { PageArea } from './shelf-packer.ts';

export const ENTRY_TEXELS = 6;
export const ENTRIES_PER_ROW = 128;
const WORDS_PER_ENTRY = ENTRY_TEXELS * 4;
export const WORDS_PER_ROW = ENTRIES_PER_ROW * WORDS_PER_ENTRY;
const SHORTS_PER_ENTRY = WORDS_PER_ENTRY * 2;
const ENTRY_BYTES = WORDS_PER_ENTRY * 4;
const ATLAS_SHORT = 20;
const ATLAS_SHORTS = 6;
const FLAGS_SHORT = 5;
const TINT_WORD = 13;
const SHAPE_FLOAT = 14;
const INITIAL_CAPACITY = 2 * ENTRIES_PER_ROW;
const GLOW_FLAG = 1;
const OWN_LIGHT_SHIFT = 8;
const HIGHLIGHT_FLAGS: Readonly<Record<HighlightColor, number>> = { green: 2, blue: 4, purple: 6 };

export interface Picture {
  readonly backdrop: number;
  readonly darkArea: DarkArea | undefined;
  readonly layers: readonly SceneLayer[];
  readonly light: number;
  readonly lampLight: LampLight | undefined;
}

export type BlendGroup = 'over' | 'subtract' | 'darken' | 'opening' | 'view';

interface ImageOptions {
  readonly atlas: FrameAtlas;
  readonly shape: readonly number[];
}

interface WrittenEntries {
  readonly source: Sprite | readonly Surface[];
  readonly shape: LightShape | undefined;
  readonly blockerNumber: number | undefined;
  readonly entryCount: number;
}

export interface EntryRun {
  readonly blendGroup: BlendGroup;
  readonly start: number;
  count: number;
}

const chooseBlendGroup = (blend: Blend): BlendGroup => (blend === 'normal' || blend === 'add' ? 'over' : blend);

const numberBlockers = (lampLight: LampLight | undefined): ReadonlyMap<LightShape | undefined, number> =>
  new Map(lampLight?.blockers.map((shape, position) => [shape, position + 1]));

export class DrawList {
  #storage = new ArrayBuffer(INITIAL_CAPACITY * ENTRY_BYTES);
  #floats = new Float32Array(this.#storage);
  #shorts = new Uint16Array(this.#storage);
  #words = new Uint32Array(this.#storage);
  #count = 0;
  #runs: EntryRun[] = [];
  readonly #changedRows = new ChangedRows();
  #written: (WrittenEntries | undefined)[] = [];
  #blendGroups: BlendGroup[] = [];
  #blockerNumbers: ReadonlyMap<LightShape | undefined, number> = new Map();

  get runs(): readonly EntryRun[] {
    return this.#runs;
  }

  get changedRows(): readonly RowRun[] {
    return this.#changedRows.runs;
  }

  get rowCount(): number {
    return Math.ceil(this.#count / ENTRIES_PER_ROW);
  }

  get words(): Uint32Array {
    return this.#words;
  }

  forget(): void {
    this.#written = [];
  }

  fill({ lampLight, layers }: Picture, atlas: FrameAtlas): void {
    this.#count = 0;
    this.#runs = [];
    this.#changedRows.clear();
    this.#blockerNumbers = numberBlockers(lampLight);
    for (const { spriteRuns, surfaces, windowViews } of layers) {
      this.#addSurfaces(surfaces, 'over', atlas);
      if (windowViews) {
        this.#addSurfaces(windowViews.openings, 'opening', atlas);
        this.#addSurfaces(windowViews.views, 'view', atlas);
      }
      for (const spriteRun of spriteRuns) this.#addRun(spriteRun, lampLight, atlas);
    }
    for (const lamp of lampLight?.lamps ?? []) this.#addHalo(lamp);
    this.#written.length = this.#count;
  }

  #addRun({ end, sprites, start }: SpriteRun, lampLight: LampLight | undefined, atlas: FrameAtlas): void {
    for (let place = start; place < end; place += 1) {
      const sprite = sprites[place];
      if (sprite) this.#addSprite(sprite, lampLight?.shapes.get(sprite.images), atlas);
    }
  }

  #addSurfaces(surfaces: readonly Surface[], blendGroup: BlendGroup, atlas: FrameAtlas): void {
    const start = this.#count;
    const written = this.#written[start];
    if (written?.source === surfaces) {
      this.#keepEntries(written.entryCount);
      return;
    }
    for (const surface of surfaces) this.#addSurface(surface, blendGroup, atlas);
    const entryCount = surfaces.length;
    if (entryCount === 0) return;
    this.#written[start] = { source: surfaces, shape: undefined, blockerNumber: undefined, entryCount };
  }

  #addSurface(surface: Surface, blendGroup: BlendGroup, atlas: FrameAtlas): void {
    this.#reserveEntry();
    const { across, down, frame, origin, plane, textureHeight, textureWidth, textureX, textureY, tint } = surface;
    this.#floats.set(
      [origin.x, origin.y, across.x, across.y, down.x, down.y, textureX, textureY, textureWidth, textureHeight],
      this.#count * WORDS_PER_ENTRY,
    );
    const area = frame ? atlas.locate(frame) : undefined;
    if (frame && area) this.#setAtlasArea(frame, area, 0);
    else this.#shorts.fill(0, this.#atlasShort, this.#atlasShort + ATLAS_SHORTS);
    this.#setShape(blendGroup === 'over' ? describePlane(plane) : UNLIT);
    this.#finishEntry(packTint(tint, 1), blendGroup);
  }

  #addHalo({ bulb, color, level }: Lamp): void {
    this.#reserveEntry();
    const { x, y } = projectPosition(bulb);
    const size = HALO_PIXELS * 2;
    this.#floats.set([x - HALO_PIXELS, y - HALO_PIXELS, size, 0, 0, size, 0, 0, 0, 0], this.#count * WORDS_PER_ENTRY);
    this.#shorts.fill(0, this.#atlasShort, this.#atlasShort + ATLAS_SHORTS);
    this.#shorts[this.#atlasShort + FLAGS_SHORT] = GLOW_FLAG;
    this.#setShape([bulb.x, bulb.y, bulb.z, LIGHT_KINDS.halo, 0, 0, 0, 0]);
    this.#finishEntry(packTint(mixTint(color), level), 'over');
  }

  #addSprite(sprite: Sprite, shape: LightShape | undefined, atlas: FrameAtlas): void {
    const start = this.#count;
    const written = this.#written[start];
    const blockerNumber = this.#blockerNumbers.get(shape);
    if (written?.source === sprite && written.shape === shape && written.blockerNumber === blockerNumber) {
      this.#keepEntries(written.entryCount);
      return;
    }
    const options = { atlas, shape: describeShape(shape, blockerNumber) };
    for (const image of sprite.images) this.#addImage(sprite, image, options);
    const entryCount = this.#count - start;
    if (entryCount > 0) this.#written[start] = { source: sprite, shape, blockerNumber, entryCount };
  }

  #keepEntries(count: number): void {
    const end = this.#count + count;
    while (this.#count < end) this.#countEntry(this.#blendGroups[this.#count] ?? 'over');
  }

  #addImage(sprite: Sprite, image: SpriteImage, { atlas, shape }: ImageOptions): void {
    const { highlight, opacity = 1, ownLight = 0, x, y } = sprite;
    const { alpha, blend, frame, isFlipped, offsetX, offsetY, tint } = image;
    const area = atlas.locate(frame);
    if (!area) return;
    this.#reserveEntry();
    const floats = this.#floats;
    const start = this.#count * WORDS_PER_ENTRY;
    floats[start] = x + offsetX + (isFlipped ? frame.width : 0);
    floats[start + 1] = y + offsetY;
    floats[start + 2] = isFlipped ? -frame.width : frame.width;
    floats.fill(0, start + 3, start + 5);
    floats[start + 5] = frame.height;
    floats.fill(0, start + 6, start + 8);
    floats[start + 8] = frame.width;
    floats[start + 9] = frame.height;
    const flags = (blend === 'add' ? GLOW_FLAG : 0) + (highlight ? HIGHLIGHT_FLAGS[highlight] : 0);
    this.#setAtlasArea(frame, area, flags | (Math.round(ownLight * OPAQUE) << OWN_LIGHT_SHIFT));
    this.#setShape(shape);
    this.#finishEntry(packTint(tint, alpha * opacity), chooseBlendGroup(blend));
  }

  get #atlasShort(): number {
    return this.#count * SHORTS_PER_ENTRY + ATLAS_SHORT;
  }

  #setAtlasArea({ height, width }: Frame, { page, x, y }: PageArea, flags: number): void {
    const shorts = this.#shorts;
    const start = this.#atlasShort;
    shorts[start] = x;
    shorts[start + 1] = y;
    shorts[start + 2] = width;
    shorts[start + 3] = height;
    shorts[start + 4] = page;
    shorts[start + 5] = flags;
  }

  #setShape(shape: readonly number[]): void {
    this.#floats.set(shape, this.#count * WORDS_PER_ENTRY + SHAPE_FLOAT);
  }

  #finishEntry(tint: number, blendGroup: BlendGroup): void {
    this.#words[this.#count * WORDS_PER_ENTRY + TINT_WORD] = tint;
    this.#written[this.#count] = undefined;
    this.#blendGroups[this.#count] = blendGroup;
    this.#changedRows.mark(Math.floor(this.#count / ENTRIES_PER_ROW));
    this.#countEntry(blendGroup);
  }

  #countEntry(blendGroup: BlendGroup): void {
    const run = this.#runs.at(-1);
    if (run?.blendGroup === blendGroup) run.count += 1;
    else this.#runs.push({ blendGroup, start: this.#count, count: 1 });
    this.#count += 1;
  }

  #reserveEntry(): void {
    if ((this.#count + 1) * ENTRY_BYTES <= this.#storage.byteLength) return;
    this.#storage = this.#storage.transfer(this.#storage.byteLength * 2);
    this.#floats = new Float32Array(this.#storage);
    this.#shorts = new Uint16Array(this.#storage);
    this.#words = new Uint32Array(this.#storage);
  }
}
