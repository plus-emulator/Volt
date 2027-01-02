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
    gl.activeTexture(gl.TEXTURE0 + DRAW_LIST_UNIT);
    if (rowCount > this.#rowCapacity) {
      this.#allocate(Math.max(rowCount, this.#rowCapacity * 2));
      const rows = new Uint32Array(this.#rowCapacity * WORDS_PER_ROW);
      rows.set(words.subarray(0, rowCount * WORDS_PER_ROW));
      this.#uploadRows(0, rows);
    } else {
      for (const { end, start } of changedRows) {
        this.#uploadRows(start, words.subarray(start * WORDS_PER_ROW, end * WORDS_PER_ROW));
      }
    }
    gl.activeTexture(gl.TEXTURE0);
  }

  release(): void {
    this.#gl.deleteTexture(this.#texture);
    this.#texture = null;
    this.#rowCapacity = 0;
  }

  #uploadRows(start: number, rows: Uint32Array): void {
    const gl = this.#gl;
    gl.texSubImage2D(
      gl.TEXTURE_2D,
      0,
      0,
      start,
      WIDTH,
      rows.length / WORDS_PER_ROW,
      gl.RGBA_INTEGER,
      gl.UNSIGNED_INT,
      rows,
    );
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
