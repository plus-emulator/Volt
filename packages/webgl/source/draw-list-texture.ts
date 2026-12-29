import { type DrawList, ENTRIES_PER_ROW, ENTRY_TEXELS } from './draw-list.ts';

export const DRAW_LIST_UNIT = 1;
const WIDTH = ENTRIES_PER_ROW * ENTRY_TEXELS;

export class DrawListTexture {
  readonly #gl: WebGL2RenderingContext;
  #texture: WebGLTexture | null = null;
  #rowCapacity = 0;

  constructor(gl: WebGL2RenderingContext) {
    this.#gl = gl;
  }

  upload({ rowCount, words }: DrawList): void {
    const gl = this.#gl;
    const rows = Math.max(rowCount, 1);
    gl.activeTexture(gl.TEXTURE0 + DRAW_LIST_UNIT);
    if (rows > this.#rowCapacity) this.#allocate(Math.max(rows, this.#rowCapacity * 2));
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, WIDTH, rows, gl.RGBA_INTEGER, gl.UNSIGNED_INT, words);
    gl.activeTexture(gl.TEXTURE0);
  }

  #allocate(rowCapacity: number): void {
    const gl = this.#gl;
    gl.deleteTexture(this.#texture);
    this.#texture = gl.createTexture();
    this.#rowCapacity = rowCapacity;
    gl.bindTexture(gl.TEXTURE_2D, this.#texture);
    gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA32UI, WIDTH, rowCapacity);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
  }
}
