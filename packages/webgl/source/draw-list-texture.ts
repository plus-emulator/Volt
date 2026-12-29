import { type DrawList, ENTRIES_PER_ROW, ENTRY_TEXELS, WORDS_PER_ROW } from './draw-list.ts';

export const DRAW_LIST_UNIT = 1;
const WIDTH = ENTRIES_PER_ROW * ENTRY_TEXELS;

export class DrawListTexture {
  readonly #gl: WebGL2RenderingContext;
  #texture: WebGLTexture | null = null;
  #rowCapacity = 0;

  constructor(gl: WebGL2RenderingContext) {
    this.#gl = gl;
  }

  upload({ changedRows, rowCount, words }: DrawList): void {
    const gl = this.#gl;
    const hasOutgrown = rowCount > this.#rowCapacity;
    gl.activeTexture(gl.TEXTURE0 + DRAW_LIST_UNIT);
    if (hasOutgrown) this.#allocate(Math.max(rowCount, this.#rowCapacity * 2));
    for (const { end, start } of hasOutgrown ? [{ start: 0, end: rowCount }] : changedRows) {
      const rows = words.subarray(start * WORDS_PER_ROW, end * WORDS_PER_ROW);
      gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, start, WIDTH, end - start, gl.RGBA_INTEGER, gl.UNSIGNED_INT, rows);
    }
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
