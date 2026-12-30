import type { Frame } from '@volt/scene';
import { type PageArea, ShelfPacker } from './shelf-packer.ts';

const PAGE_SIZE = 1024;
const MAXIMUM_PAGES = 16;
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

const isOnShelf = (area: PageArea, shelf: PageArea): boolean => area.page === shelf.page && area.y === shelf.y;

export class FrameAtlas {
  readonly #gl: WebGL2RenderingContext;
  #pageCount = 1;
  #packer = new ShelfPacker(PAGE_SIZE, this.#pageCount);
  #areas = new Map<Frame, PageArea>();
  #waitingAreas = new Map<Frame, PageArea>();
  #texture: WebGLTexture | null = null;
  #isFull = false;

  constructor(gl: WebGL2RenderingContext) {
    this.#gl = gl;
  }

  get byteLength(): number {
    return PAGE_SIZE * PAGE_SIZE * BYTES_PER_PIXEL * this.#pageCount;
  }

  locate(frame: Frame): PageArea | undefined {
    return this.#areas.get(frame) ?? this.#add(frame);
  }

  get isFull(): boolean {
    return this.#isFull;
  }

  get pageCount(): number {
    return this.#pageCount;
  }

  get usedPageCount(): number {
    return this.#packer.usedPageCount;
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
    this.#waitingAreas = new Map();
  }

  get hasWaitingFrames(): boolean {
    return this.#waitingAreas.size > 0;
  }

  uploadWaitingFrames(deadline: number): void {
    this.#texture ??= this.#createTexture();
    let startedAt = performance.now();
    while (this.#waitingAreas.size > 0) {
      this.#upload(this.#takeNeighbours());
      const finishedAt = performance.now();
      const lastUploadTime = finishedAt - startedAt;
      if (finishedAt + lastUploadTime > deadline) return;
      startedAt = finishedAt;
    }
  }

  #add(frame: Frame): PageArea | undefined {
    if (Math.max(frame.width, frame.height) > PAGE_SIZE) return undefined;
    const area = this.#packer.pack(frame.width, frame.height);
    if (!area) {
      this.#isFull = true;
      return undefined;
    }
    this.#areas.set(frame, area);
    this.#waitingAreas.set(frame, area);
    return area;
  }

  #takeNeighbours(): readonly Placement[] {
    const first = this.#waitingAreas.entries().next().value;
    if (!first) return [];
    const [firstFrame, shelf] = first;
    const neighbours = [first];
    let height = firstFrame.height;
    for (const placement of this.#waitingAreas) {
      const [frame, area] = placement;
      if (frame === firstFrame || !isOnShelf(area, shelf)) continue;
      height = Math.max(height, frame.height);
      if ((area.x + frame.width - shelf.x) * height > MOST_PIXELS_PER_UPLOAD) break;
      neighbours.push(placement);
    }
    for (const [frame] of neighbours) this.#waitingAreas.delete(frame);
    return neighbours;
  }

  #upload(neighbours: readonly Placement[]): void {
    const [, first] = neighbours[0] ?? [];
    if (!first) return;
    const width = Math.max(...neighbours.map(([frame, area]) => area.x + frame.width)) - first.x;
    const height = Math.max(...neighbours.map(([frame]) => frame.height));
    const band = { pixels: new Uint32Array(width * height), width };
    for (const [frame, area] of neighbours) writeFramePixels(frame, band, area.x - first.x);
    const gl = this.#gl;
    const { page, x, y } = first;
    const bytes = new Uint8Array(band.pixels.buffer);
    gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, x, y, page, width, height, 1, gl.RGBA, gl.UNSIGNED_BYTE, bytes);
  }

  #createTexture(): WebGLTexture {
    const gl = this.#gl;
    const texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D_ARRAY, texture);
    gl.texStorage3D(gl.TEXTURE_2D_ARRAY, 1, gl.RGBA8, PAGE_SIZE, PAGE_SIZE, this.#pageCount);
    gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    return texture;
  }
}
