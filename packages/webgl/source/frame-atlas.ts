import type { PixelSheet } from '@volt/assets';
import type { Frame } from '@volt/scene';
import { type PageArea, ShelfPacker } from './shelf-packer.ts';

const PAGE_SIZE = 1024;
const MAXIMUM_PAGES = 16;
const BYTES_PER_PIXEL = 4;

type SheetFinder = (sheetName: string) => PixelSheet | undefined;

export class FrameAtlas {
  readonly #gl: WebGL2RenderingContext;
  readonly #findSheet: SheetFinder;
  #pageCount = 1;
  #packer = new ShelfPacker(PAGE_SIZE, this.#pageCount);
  #areas = new Map<Frame, PageArea>();
  #texture: WebGLTexture;
  #isFull = false;

  constructor(gl: WebGL2RenderingContext, findSheet: SheetFinder) {
    this.#gl = gl;
    this.#findSheet = findSheet;
    this.#texture = this.#createTexture();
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

  restart(growth: number): void {
    this.#isFull = false;
    this.#pageCount = Math.min(MAXIMUM_PAGES, this.#pageCount * growth);
    this.#packer = new ShelfPacker(PAGE_SIZE, this.#pageCount);
    this.#areas = new Map();
    this.#gl.deleteTexture(this.#texture);
    this.#texture = this.#createTexture();
  }

  #add(frame: Frame): PageArea | undefined {
    const sheet = this.#findSheet(frame.sheetName);
    if (!sheet || Math.max(frame.width, frame.height) > PAGE_SIZE) return undefined;
    const area = this.#packer.pack(frame.width, frame.height);
    if (!area) {
      this.#isFull = true;
      return undefined;
    }
    this.#areas.set(frame, area);
    this.#upload(sheet, frame, area);
    return area;
  }

  #upload({ pixels, width: sheetWidth }: PixelSheet, { height, width, x, y }: Frame, area: PageArea): void {
    const gl = this.#gl;
    gl.pixelStorei(gl.UNPACK_ROW_LENGTH, sheetWidth);
    gl.texSubImage3D(
      gl.TEXTURE_2D_ARRAY,
      0,
      area.x,
      area.y,
      area.page,
      width,
      height,
      1,
      gl.RGBA,
      gl.UNSIGNED_BYTE,
      pixels,
      (y * sheetWidth + x) * BYTES_PER_PIXEL,
    );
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
