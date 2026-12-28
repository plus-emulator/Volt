import type { Blend, Frame, SceneLayer, Sprite, Surface } from '@volt/scene';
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

export type BlendGroup = 'over' | 'subtract' | 'darken';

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

const mirrorSprite = ({ frame, isFlipped, x, y }: Sprite): readonly number[] =>
  isFlipped
    ? [x + frame.width, y, -frame.width, 0, 0, frame.height, 0, 0, frame.width, frame.height]
    : [x, y, frame.width, 0, 0, frame.height, 0, 0, frame.width, frame.height];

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
    this.#reserve(layers.reduce((total, { sprites, surfaces }) => total + surfaces.length + sprites.length, 0));
    for (const { sprites, surfaces } of layers) {
      for (const surface of surfaces) this.#addSurface(surface, atlas);
      for (const sprite of sprites) this.#addSprite(sprite, atlas);
    }
  }

  #addSurface(surface: Surface, atlas: FrameAtlas): void {
    const { across, down, frame, origin, textureHeight, textureWidth, textureX, textureY, tint } = surface;
    this.#floats.set(
      [origin.x, origin.y, across.x, across.y, down.x, down.y, textureX, textureY, textureWidth, textureHeight],
      this.#count * FLOATS_PER_INSTANCE,
    );
    const area = frame ? atlas.locate(frame) : undefined;
    if (frame && area) this.#setAtlasArea(frame, area, 'normal');
    else this.#shorts.fill(0, this.#atlasShort, this.#atlasShort + ATLAS_SHORTS);
    this.#finishInstance(packTint(tint, 1), 'over');
  }

  #addSprite(sprite: Sprite, atlas: FrameAtlas): void {
    const area = atlas.locate(sprite.frame);
    if (!area) return;
    this.#floats.set(mirrorSprite(sprite), this.#count * FLOATS_PER_INSTANCE);
    this.#setAtlasArea(sprite.frame, area, sprite.blend);
    this.#finishInstance(packTint(sprite.tint, sprite.alpha), chooseBlendGroup(sprite.blend));
  }

  get #atlasShort(): number {
    return this.#count * SHORTS_PER_INSTANCE + ATLAS_SHORT;
  }

  #setAtlasArea({ height, width }: Frame, { page, x, y }: PageArea, blend: Blend): void {
    this.#shorts.set([x, y, width, height, page, blend === 'add' ? 1 : 0], this.#atlasShort);
  }

  #finishInstance(tint: number, blendGroup: BlendGroup): void {
    this.#tints[this.#count * FLOATS_PER_INSTANCE + TINT_FLOAT] = tint;
    const run = this.#runs.at(-1);
    if (run?.blendGroup === blendGroup) run.count += 1;
    else this.#runs.push({ blendGroup, start: this.#count, count: 1 });
    this.#count += 1;
  }

  #reserve(instanceCount: number): void {
    const byteCount = instanceCount * INSTANCE_BYTES;
    if (byteCount <= this.#storage.byteLength) return;
    this.#storage = new ArrayBuffer(byteCount * 2);
    this.#floats = new Float32Array(this.#storage);
    this.#shorts = new Uint16Array(this.#storage);
    this.#tints = new Uint32Array(this.#storage);
  }
}
