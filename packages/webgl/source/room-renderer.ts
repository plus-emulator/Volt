import darknessSource from './darkness.glsl?raw';
import { FrameAtlas } from './frame-atlas.ts';
import fullViewSource from './full-view.glsl?raw';
import { type BlendGroup, InstanceBuffer, type Picture } from './instance-buffer.ts';
import { RoomPrograms } from './room-programs.ts';
import { ShrunkenPicture } from './shrunken-picture.ts';
import { type Camera, describeInstances, splitColor } from './sprite-program.ts';

const ATTRIBUTE_COUNT = 9;
const QUAD_VERTICES = 4;
const ATLAS_GROWTHS = [1, 2, 2, 2, 2];

interface GraphicsState {
  readonly programs: RoomPrograms;
  readonly atlas: FrameAtlas;
  darkPrograms: RoomPrograms | undefined;
  readonly shrunkenPicture: ShrunkenPicture;
}

const isSameCamera = (camera: Camera, drawn: Camera | undefined): boolean =>
  camera.x === drawn?.x && camera.y === drawn.y && camera.zoom === drawn.zoom;

export class RoomRenderer {
  readonly #gl: WebGL2RenderingContext;
  readonly #isSeeThrough: boolean;
  readonly #instances = new InstanceBuffer();
  #graphics: GraphicsState;
  #drawnPicture: Picture | undefined;
  #drawnCamera: Camera | undefined;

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
    this.#drawnPicture = undefined;
    this.#instances.forget();
  }

  release(): void {
    this.#gl.getExtension('WEBGL_lose_context')?.loseContext();
  }

  forgetFrames(): void {
    this.#restartAtlas(1);
    this.#drawnPicture = undefined;
  }

  resize(width: number, height: number): void {
    const { canvas } = this.#gl;
    canvas.width = width;
    canvas.height = height;
    this.#drawnCamera = undefined;
  }

  draw(picture: Picture, camera: Camera): void {
    if (isSameCamera(camera, this.#drawnCamera) && this.#isDrawn(picture)) return;
    const { backdrop, darkArea, lampLight, layers, light } = picture;
    if (layers !== this.#drawnPicture?.layers) this.#uploadInstances(picture);
    this.#drawnCamera = camera;
    this.#drawnPicture = { backdrop, darkArea, lampLight, layers, light };
    const gl = this.#gl;
    const shrunkenPicture = this.#startPicture(camera.zoom);
    this.#chooseBackdrop(backdrop, 1 - (darkArea?.depth ?? 0));
    gl.clear(gl.COLOR_BUFFER_BIT | gl.STENCIL_BUFFER_BIT);
    this.#chooseProgram(picture, camera);
    this.#drawInstances();
    shrunkenPicture?.finish();
  }

  #startPicture(zoom: number): ShrunkenPicture | undefined {
    const gl = this.#gl;
    gl.viewport(0, 0, gl.canvas.width, gl.canvas.height);
    if (!this.#isSeeThrough || zoom >= 1) return undefined;
    const { shrunkenPicture } = this.#graphics;
    shrunkenPicture.start(zoom);
    return shrunkenPicture;
  }

  #drawInstances(): void {
    const gl = this.#gl;
    for (const { blendGroup, count, start } of this.#instances.runs) {
      this.#chooseBlending(blendGroup);
      this.#chooseStencil(blendGroup);
      describeInstances(gl, start);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, QUAD_VERTICES, count);
    }
  }

  #isDrawn({ backdrop, layers, light }: Picture): boolean {
    const drawn = this.#drawnPicture;
    return layers === drawn?.layers && light === drawn.light && backdrop === drawn.backdrop;
  }

  #chooseProgram({ darkArea, lampLight, light }: Picture, camera: Camera): void {
    const graphics = this.#graphics;
    if (darkArea) graphics.darkPrograms ??= new RoomPrograms(this.#gl, darknessSource);
    const programs = (darkArea && graphics.darkPrograms) ?? graphics.programs;
    programs.use(camera, { darkArea, light }, lampLight);
  }

  #uploadInstances(picture: Picture): void {
    const { atlas } = this.#graphics;
    this.#instances.fill(picture, atlas);
    for (const growth of ATLAS_GROWTHS) {
      if (!atlas.isFull) break;
      this.#restartAtlas(atlas.pageCount * growth);
      this.#instances.fill(picture, atlas);
    }
    this.#gl.bufferData(this.#gl.ARRAY_BUFFER, this.#instances.bytes, this.#gl.DYNAMIC_DRAW);
  }

  #restartAtlas(pageCount: number): void {
    this.#graphics.atlas.restart(pageCount);
    this.#instances.forget();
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
      darkPrograms: undefined,
      shrunkenPicture: new ShrunkenPicture(gl),
    };
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    for (let attribute = 0; attribute < ATTRIBUTE_COUNT; attribute += 1) {
      gl.enableVertexAttribArray(attribute);
      gl.vertexAttribDivisor(attribute, 1);
    }
    gl.enable(gl.BLEND);
    gl.enable(gl.STENCIL_TEST);
    return graphics;
  }
}
