import type { FrameBudget } from '@volt/scene';
import darknessSource from './darkness.glsl?raw';
import { type BlendGroup, DrawList, type Picture } from './draw-list.ts';
import { DrawListTexture } from './draw-list-texture.ts';
import { FrameAtlas } from './frame-atlas.ts';
import { type DrawTiming, FramePace } from './frame-pace.ts';
import fullViewSource from './full-view.glsl?raw';
import { RoomPrograms } from './room-programs.ts';
import { ShrunkenPicture } from './shrunken-picture.ts';
import { type RoomShift, splitColor } from './sprite-program.ts';

const VERTICES_PER_ENTRY = 6;

interface GraphicsState {
  readonly programs: RoomPrograms;
  readonly atlas: FrameAtlas;
  readonly drawListTexture: DrawListTexture;
  darkPrograms: RoomPrograms | undefined;
  readonly shrunkenPicture: ShrunkenPicture;
}

const isSameShift = (shift: RoomShift, drawn: RoomShift | undefined): boolean =>
  shift.x === drawn?.x && shift.y === drawn.y && shift.zoom === drawn.zoom;

export class RoomRenderer {
  readonly #gl: WebGL2RenderingContext;
  readonly #isSeeThrough: boolean;
  readonly #pace = new FramePace();
  #drawList = new DrawList();
  #graphics: GraphicsState;
  #filledLayers: Picture['layers'] | undefined;
  #isAtlasOverflowing = false;
  #drawnPicture: Picture | undefined;
  #drawnShift: RoomShift | undefined;

  constructor(canvas: HTMLCanvasElement, isSeeThrough = false) {
    const gl = canvas.getContext('webgl2', { alpha: isSeeThrough, antialias: false, depth: false, stencil: true });
    if (!gl) throw new Error('This browser has no WebGL2');
    this.#gl = gl;
    this.#isSeeThrough = isSeeThrough;
    this.#graphics = this.#createGraphics();
  }

  get textureBytes(): number {
    return this.#graphics.atlas.byteLength;
  }

  restoreGraphics(): void {
    this.#graphics = this.#createGraphics();
    this.#forgetDrawList();
  }

  release(): void {
    this.#gl.getExtension('WEBGL_lose_context')?.loseContext();
  }

  forgetFrames(): void {
    this.#graphics.atlas.changeRoom();
    this.#forgetDrawList();
  }

  releaseSpareTextures(): boolean {
    const { atlas, drawListTexture } = this.#graphics;
    if (!atlas.releaseSparePages()) return false;
    drawListTexture.release();
    this.#forgetDrawList();
    return true;
  }

  forgetPicture(): void {
    this.#drawnPicture = undefined;
  }

  forgetShift(): void {
    this.#drawnShift = undefined;
  }

  resize(width: number, height: number): void {
    const { canvas } = this.#gl;
    canvas.width = width;
    canvas.height = height;
    this.forgetShift();
  }

  planFrame(deadline: number): FrameBudget {
    return this.#pace.plan(deadline, this.#graphics.atlas.waitingPixelCount);
  }

  postpone(isBuilding: boolean): void {
    this.#pace.postpone(isBuilding);
  }

  draw(picture: Picture, shift: RoomShift, timing: DrawTiming): boolean {
    if (isSameShift(shift, this.#drawnShift) && this.#isDrawn(picture)) return true;
    const { backdrop, darkArea, lampLight, layers, light } = picture;
    if (layers !== this.#filledLayers) this.#uploadDrawList(picture);
    if (!this.#pace.upload(this.#graphics.atlas, timing, this.#drawnPicture !== undefined)) return false;
    this.#drawnShift = shift;
    this.#drawnPicture = { backdrop, darkArea, lampLight, layers, light };
    const gl = this.#gl;
    const shrunkenPicture = this.#startPicture(shift.zoom);
    this.#chooseBackdrop(backdrop, 1 - (darkArea?.depth ?? 0));
    gl.clear(gl.COLOR_BUFFER_BIT | gl.STENCIL_BUFFER_BIT);
    this.#chooseProgram(picture, shift);
    this.#drawSprites();
    shrunkenPicture?.finish();
    return true;
  }

  #startPicture(zoom: number): ShrunkenPicture | undefined {
    const gl = this.#gl;
    gl.viewport(0, 0, gl.canvas.width, gl.canvas.height);
    if (!this.#isSeeThrough || zoom >= 1) return undefined;
    const { shrunkenPicture } = this.#graphics;
    shrunkenPicture.start(zoom);
    return shrunkenPicture;
  }

  #drawSprites(): void {
    const gl = this.#gl;
    for (const { blendGroup, count, start } of this.#drawList.runs) {
      this.#chooseBlending(blendGroup);
      this.#chooseStencil(blendGroup);
      gl.drawArrays(gl.TRIANGLES, start * VERTICES_PER_ENTRY, count * VERTICES_PER_ENTRY);
    }
  }

  #isDrawn({ backdrop, layers, light }: Picture): boolean {
    const drawn = this.#drawnPicture;
    return layers === drawn?.layers && light === drawn.light && backdrop === drawn.backdrop;
  }

  #chooseProgram({ darkArea, lampLight, light }: Picture, shift: RoomShift): void {
    const graphics = this.#graphics;
    if (darkArea) graphics.darkPrograms ??= new RoomPrograms(this.#gl, darknessSource);
    const programs = (darkArea && graphics.darkPrograms) ?? graphics.programs;
    programs.use(shift, { darkArea, light }, lampLight);
  }

  #uploadDrawList(picture: Picture): void {
    const { atlas, drawListTexture } = this.#graphics;
    this.#drawList.fill(picture, atlas);
    if (atlas.isFull && atlas.hasLastRoomFrames) {
      this.#restartAtlas(atlas.pageCount);
      this.#drawList.fill(picture, atlas);
    }
    while (atlas.isFull && atlas.grow()) {
      this.#drawList.forget();
      this.#drawList.fill(picture, atlas);
    }
    if (atlas.isFull && !this.#isAtlasOverflowing) {
      this.#restartAtlas(atlas.pageCount);
      this.#drawList.fill(picture, atlas);
    }
    this.#isAtlasOverflowing = atlas.isFull;
    drawListTexture.upload(this.#drawList);
    this.#filledLayers = picture.layers;
  }

  #forgetDrawList(): void {
    this.#isAtlasOverflowing = false;
    this.#drawList = new DrawList();
    this.#filledLayers = undefined;
    this.forgetPicture();
  }

  #restartAtlas(pageCount: number): void {
    this.#graphics.atlas.restart(pageCount);
    this.#isAtlasOverflowing = false;
    this.#drawList.forget();
  }

  #chooseBackdrop(color: number, brightness: number): void {
    const [red, green, blue] = splitColor(color);
    if (this.#isSeeThrough) this.#gl.clearColor(0, 0, 0, 0);
    else this.#gl.clearColor(red * brightness, green * brightness, blue * brightness, 1);
  }

  #chooseBlending(blendGroup: BlendGroup): void {
    const gl = this.#gl;
    const isOver = blendGroup !== 'subtract' && blendGroup !== 'darken';
    gl.blendFunc(gl.ONE, isOver ? gl.ONE_MINUS_SRC_ALPHA : gl.ONE);
    if (isOver) gl.blendEquation(gl.FUNC_ADD);
    else gl.blendEquation(blendGroup === 'darken' ? gl.MIN : gl.FUNC_REVERSE_SUBTRACT);
  }

  #chooseStencil(blendGroup: BlendGroup): void {
    const gl = this.#gl;
    const isOpening = blendGroup === 'opening';
    gl.colorMask(!isOpening, !isOpening, !isOpening, !isOpening);
    gl.stencilFunc(isOpening || blendGroup !== 'view' ? gl.ALWAYS : gl.EQUAL, 1, 1);
    gl.stencilOp(gl.KEEP, gl.KEEP, isOpening ? gl.REPLACE : gl.KEEP);
  }

  #createGraphics(): GraphicsState {
    const gl = this.#gl;
    const graphics = {
      programs: new RoomPrograms(gl, fullViewSource),
      atlas: new FrameAtlas(gl),
      drawListTexture: new DrawListTexture(gl),
      darkPrograms: undefined,
      shrunkenPicture: new ShrunkenPicture(gl),
    };
    gl.enable(gl.BLEND);
    gl.enable(gl.STENCIL_TEST);
    return graphics;
  }
}
