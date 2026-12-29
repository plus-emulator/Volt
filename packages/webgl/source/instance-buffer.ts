import type { Blend, Frame, HighlightColor, SceneLayer, Sprite, SpriteImage, Surface } from '@volt/scene';
import type { FrameAtlas } from './frame-atlas.ts';
import type { PageArea } from './shelf-packer.ts';

export const INSTANCE_BYTES = 56;
const FLOATS_PER_INSTANCE = INSTANCE_BYTES / 4;
const SHORTS_PER_INSTANCE = INSTANCE_BYTES / 2;
const ATLAS_SHORT = 20;
const ATLAS_SHORTS = 6;
const TINT_FLOAT = 13;
const INITIAL_CAPACITY = 256;
const OPAQUE = 0xff;
const GLOW_FLAG = 1;
const HIGHLIGHT_FLAGS: Readonly<Record<HighlightColor, number>> = { green: 2, blue: 4, purple: 6 };

export type BlendGroup = 'over' | 'subtract' | 'darken' | 'opening' | 'view';

export interface InstanceRun {
  readonly blendGroup: BlendGroup;
  readonly start: number;
  count: number;
}

const chooseBlendGroup = (blend: Blend): BlendGroup => (blend === 'normal' || blend === 'add' ? 'over' : blend);

const packTint = (tint: number, alpha: number): number => {
  const red = (tint >> 16) & 0xff;
  const green = tint & 0xff00;
  const blue = (tint & 0xff) << 16;
  return (red | green | blue | (Math.round(alpha * OPAQUE) << 24)) >>> 0;
};

export class InstanceBuffer {
  #storage = new ArrayBuffer(INITIAL_CAPACITY * INSTANCE_BYTES);
  #floats = new Float32Array(this.#storage);
  #shorts = new Uint16Array(this.#storage);
  #tints = new Uint32Array(this.#storage);
  #count = 0;
  #runs: InstanceRun[] = [];

  get runs(): readonly InstanceRun[] {
    return this.#runs;
  }

  get bytes(): Uint8Array {
    return new Uint8Array(this.#storage, 0, this.#count * INSTANCE_BYTES);
  }

  fill(layers: readonly SceneLayer[], atlas: FrameAtlas): void {
    this.#count = 0;
    this.#runs = [];
    for (const { sprites, surfaces, windowViews } of layers) {
      this.#addSurfaces(surfaces, 'over', atlas);
      if (windowViews) {
        this.#addSurfaces(windowViews.openings, 'opening', atlas);
        this.#addSurfaces(windowViews.views, 'view', atlas);
      }
      for (const sprite of sprites) {
        for (const image of sprite.images) this.#addImage(sprite, image, atlas);
      }
    }
  }

  #addSurfaces(surfaces: readonly Surface[], blendGroup: BlendGroup, atlas: FrameAtlas): void {
    for (const surface of surfaces) this.#addSurface(surface, blendGroup, atlas);
  }

  #addSurface(surface: Surface, blendGroup: BlendGroup, atlas: FrameAtlas): void {
    this.#reserveInstance();
    const { across, down, frame, origin, textureHeight, textureWidth, textureX, textureY, tint } = surface;
    this.#floats.set(
      [origin.x, origin.y, across.x, across.y, down.x, down.y, textureX, textureY, textureWidth, textureHeight],
      this.#count * FLOATS_PER_INSTANCE,
    );
    const area = frame ? atlas.locate(frame) : undefined;
    if (frame && area) this.#setAtlasArea(frame, area, 0);
    else this.#shorts.fill(0, this.#atlasShort, this.#atlasShort + ATLAS_SHORTS);
    this.#finishInstance(packTint(tint, 1), blendGroup);
  }

  #addImage({ highlight, x, y }: Sprite, image: SpriteImage, atlas: FrameAtlas): void {
    const { alpha, blend, frame, isFlipped, offsetX, offsetY, tint } = image;
    const area = atlas.locate(frame);
    if (!area) return;
    this.#reserveInstance();
    const floats = this.#floats;
    const start = this.#count * FLOATS_PER_INSTANCE;
    floats[start] = x + offsetX + (isFlipped ? frame.width : 0);
    floats[start + 1] = y + offsetY;
    floats[start + 2] = isFlipped ? -frame.width : frame.width;
    floats.fill(0, start + 3, start + 5);
    floats[start + 5] = frame.height;
    floats.fill(0, start + 6, start + 8);
    floats[start + 8] = frame.width;
    floats[start + 9] = frame.height;
    this.#setAtlasArea(frame, area, (blend === 'add' ? GLOW_FLAG : 0) + (highlight ? HIGHLIGHT_FLAGS[highlight] : 0));
    this.#finishInstance(packTint(tint, alpha), chooseBlendGroup(blend));
  }

  get #atlasShort(): number {
    return this.#count * SHORTS_PER_INSTANCE + ATLAS_SHORT;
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

  #finishInstance(tint: number, blendGroup: BlendGroup): void {
    this.#tints[this.#count * FLOATS_PER_INSTANCE + TINT_FLOAT] = tint;
    const run = this.#runs.at(-1);
    if (run?.blendGroup === blendGroup) run.count += 1;
    else this.#runs.push({ blendGroup, start: this.#count, count: 1 });
    this.#count += 1;
  }

  #reserveInstance(): void {
    if ((this.#count + 1) * INSTANCE_BYTES <= this.#storage.byteLength) return;
    this.#storage = this.#storage.transfer(this.#storage.byteLength * 2);
    this.#floats = new Float32Array(this.#storage);
    this.#shorts = new Uint16Array(this.#storage);
    this.#tints = new Uint32Array(this.#storage);
  }
}
