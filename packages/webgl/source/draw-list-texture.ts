import { type DrawList, ENTRIES_PER_ROW, ENTRY_TEXELS } from './draw-list.ts';

export const DRAW_LIST_UNIT = 1;

export class DrawListTexture {
  readonly #gl: WebGL2RenderingContext;

  constructor(gl: WebGL2RenderingContext) {
    this.#gl = gl;
    gl.activeTexture(gl.TEXTURE0 + DRAW_LIST_UNIT);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    gl.activeTexture(gl.TEXTURE0);
  }

  upload({ rowCount, words }: DrawList): void {
    const gl = this.#gl;
    const width = ENTRIES_PER_ROW * ENTRY_TEXELS;
    gl.activeTexture(gl.TEXTURE0 + DRAW_LIST_UNIT);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32UI, width, rowCount, 0, gl.RGBA_INTEGER, gl.UNSIGNED_INT, words);
    gl.activeTexture(gl.TEXTURE0);
  }
}
