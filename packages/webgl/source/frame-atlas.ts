import type { Frame } from '@volt/scene';
import { type PageArea, ShelfPacker } from './shelf-packer.ts';

const PAGE_SIZE = 1024;
const MAXIMUM_PAGES = 16;
const MOST_PAGES_KEPT = 4;
const BYTES_PER_PIXEL = 4;
const MOST_PIXELS_PER_UPLOAD = 32_768;

type Placement = readonly [Frame, PageArea];

interface Band {
  readonly pixels: Uint32Array;
  readonly width: number;
}

const writeFramePixels = ({ height, sheet, width, x, y }: Frame, band: Band, left: number): void => {
  for (let row = 0; row < height; row += 1) {
    const rowStart = (y + row) * sheet.width + x;
    const bandStart = row * band.width + left;
    for (let column = 0; column < width; column += 1) {
      band.pixels[bandStart + column] = sheet.palette[sheet.colorIndexes[rowStart + column] ?? 0] ?? 0;
    }
  }
};

const countNeighbours = (shelf: readonly Placement[]): number => {
  const left = shelf[0]?.[1].x ?? 0;
  let height = 0;
  let count = 0;
  for (const [frame, area] of shelf) {
    height = Math.max(height, frame.height);
    if (count > 0 && (area.x + frame.width - left) * height > MOST_PIXELS_PER_UPLOAD) return count;
    count += 1;
  }
  return count;
};

const countPixels = ({ height, width }: Frame): number => width * height;

const findShelfKey = ({ page, y }: PageArea): number => page * PAGE_SIZE + y;

export class FrameAtlas {
  readonly #gl: WebGL2RenderingContext;
  #pageCount = 1;
  #packer = new ShelfPacker(PAGE_SIZE, this.#pageCount);
  #areas = new Map<Frame, PageArea>();
  #lastRoomAreas = new Map<Frame, PageArea>();
  #waitingShelves = new Map<number, Placement[]>();
  readonly #bandPixels = new Uint32Array(MOST_PIXELS_PER_UPLOAD);
  #texture: WebGLTexture | null = null;
  #isFull = false;
  #waitingPixelCount = 0;

  constructor(gl: WebGL2RenderingContext) {
    this.#gl = gl;
  }

  get byteLength(): number {
    return PAGE_SIZE * PAGE_SIZE * BYTES_PER_PIXEL * this.#pageCount;
  }

  locate(frame: Frame): PageArea | undefined {
    return this.#areas.get(frame) ?? this.#keepFromLastRoom(frame) ?? this.#add(frame);
  }

  get isFull(): boolean {
    return this.#isFull;
  }

  get pageCount(): number {
    return this.#pageCount;
  }

  restart(pageCount: number): void {
    const nextPageCount = Math.min(MAXIMUM_PAGES, pageCount);
    if (nextPageCount !== this.#pageCount) {
      this.#gl.deleteTexture(this.#texture);
      this.#texture = null;
    }
    this.#isFull = false;
    this.#pageCount = nextPageCount;
    this.#packer = new ShelfPacker(PAGE_SIZE, this.#pageCount);
    this.#areas = new Map();
    this.#lastRoomAreas = new Map();
    this.#forgetWaitingFrames();
  }

  get hasLastRoomFrames(): boolean {
    return this.#lastRoomAreas.size > 0;
  }

  grow(): boolean {
    if (this.#pageCount >= MAXIMUM_PAGES) return false;
    const smallerTexture = this.#texture;
    const smallerPageCount = this.#pageCount;
    this.#pageCount = Math.min(MAXIMUM_PAGES, smallerPageCount * 2);
    this.#packer.addPages(this.#pageCount - smallerPageCount);
    this.#isFull = false;
    if (!smallerTexture) return true;
    this.#texture = this.#createTexture();
    this.#copyPages(smallerTexture, smallerPageCount);
    this.#gl.deleteTexture(smallerTexture);
    return true;
  }

  changeRoom(): void {
    if (this.#areas.size === 0) return;
    if (this.#pageCount > MOST_PAGES_KEPT && this.#isRoomSmall()) {
      this.restart(1);
      return;
    }
    for (const shelf of this.#waitingShelves.values()) {
      for (const [frame] of shelf) this.#areas.delete(frame);
    }
    this.#forgetWaitingFrames();
    this.#lastRoomAreas = this.#areas;
    this.#areas = new Map();
  }

  releaseSparePages(): boolean {
    if (this.#pageCount <= MOST_PAGES_KEPT || this.#areas.size > 0) return false;
    this.restart(1);
    return true;
  }

  get waitingPixelCount(): number {
    return this.#waitingPixelCount;
  }

  get hasWaitingFrames(): boolean {
    return this.#waitingShelves.size > 0;
  }

  uploadWaitingFrames(deadline: number): void {
    this.#texture ??= this.#createTexture();
    let startedAt = performance.now();
    while (this.#waitingShelves.size > 0) {
      this.#upload(this.#takeNeighbours());
      const finishedAt = performance.now();
      const lastUploadTime = finishedAt - startedAt;
      if (finishedAt + lastUploadTime > deadline) return;
      startedAt = finishedAt;
    }
  }

  #keepFromLastRoom(frame: Frame): PageArea | undefined {
    const area = this.#lastRoomAreas.get(frame);
    if (area) this.#areas.set(frame, area);
    return area;
  }

  #add(frame: Frame): PageArea | undefined {
    if (Math.max(frame.width, frame.height) > PAGE_SIZE) return undefined;
    const area = this.#packer.pack(frame.width, frame.height);
    if (!area) {
      this.#isFull = true;
      return undefined;
    }
    this.#areas.set(frame, area);
    this.#waitingPixelCount += countPixels(frame);
    const shelfKey = findShelfKey(area);
    const shelf = this.#waitingShelves.get(shelfKey);
    if (shelf) shelf.push([frame, area]);
    else this.#waitingShelves.set(shelfKey, [[frame, area]]);
    return area;
  }

  #isRoomSmall(): boolean {
    let pixelCount = 0;
    for (const frame of this.#areas.keys()) pixelCount += countPixels(frame);
    return pixelCount <= PAGE_SIZE * PAGE_SIZE;
  }

  #takeNeighbours(): readonly Placement[] {
    const [shelfKey, shelf] = this.#waitingShelves.entries().next().value ?? [0, []];
    const count = countNeighbours(shelf);
    if (count === shelf.length) this.#waitingShelves.delete(shelfKey);
    const neighbours = shelf.splice(0, count);
    for (const [frame] of neighbours) this.#waitingPixelCount -= countPixels(frame);
    return neighbours;
  }

  #forgetWaitingFrames(): void {
    this.#waitingShelves = new Map();
    this.#waitingPixelCount = 0;
  }

  #upload(neighbours: readonly Placement[]): void {
    const [, first] = neighbours[0] ?? [];
    if (!first) return;
    const width = Math.max(...neighbours.map(([frame, area]) => area.x + frame.width)) - first.x;
    const height = Math.max(...neighbours.map(([frame]) => frame.height));
    const pixelCount = width * height;
    const pixels =
      pixelCount > this.#bandPixels.length
        ? new Uint32Array(pixelCount)
        : this.#bandPixels.subarray(0, pixelCount).fill(0);
    const band = { pixels, width };
    for (const [frame, area] of neighbours) writeFramePixels(frame, band, area.x - first.x);
    const gl = this.#gl;
    const { page, x, y } = first;
    const bytes = new Uint8Array(pixels.buffer, 0, pixelCount * BYTES_PER_PIXEL);
    gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, x, y, page, width, height, 1, gl.RGBA, gl.UNSIGNED_BYTE, bytes);
  }

  #createTexture(): WebGLTexture {
    const gl = this.#gl;
    const texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D_ARRAY, texture);
    gl.texStorage3D(gl.TEXTURE_2D_ARRAY, 1, gl.RGBA8, PAGE_SIZE, PAGE_SIZE, this.#pageCount);
    gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    this.#clearPages(texture);
    return texture;
  }

  #copyPages(source: WebGLTexture, pageCount: number): void {
    const gl = this.#gl;
    const framebuffer = gl.createFramebuffer();
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, framebuffer);
    for (let page = 0; page < pageCount; page += 1) {
      gl.framebufferTextureLayer(gl.READ_FRAMEBUFFER, gl.COLOR_ATTACHMENT0, source, 0, page);
      gl.copyTexSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, page, 0, 0, PAGE_SIZE, PAGE_SIZE);
    }
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, null);
    gl.deleteFramebuffer(framebuffer);
  }

  #clearPages(texture: WebGLTexture): void {
    const gl = this.#gl;
    const framebuffer = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer);
    gl.colorMask(true, true, true, true);
    gl.clearColor(0, 0, 0, 0);
    for (let page = 0; page < this.#pageCount; page += 1) {
      gl.framebufferTextureLayer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, texture, 0, page);
      gl.clear(gl.COLOR_BUFFER_BIT);
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.deleteFramebuffer(framebuffer);
  }
}
