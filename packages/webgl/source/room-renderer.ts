import { FrameAtlas } from './frame-atlas.ts';
import { type BlendGroup, InstanceBuffer, type Picture } from './instance-buffer.ts';
import { LampProgram } from './lamp-program.ts';
import roomLightSource from './room-light.glsl?raw';
import { type Camera, describeInstances, splitColor, SpriteProgram } from './sprite-program.ts';

const ATTRIBUTE_COUNT = 9;
const QUAD_VERTICES = 4;
const ATLAS_GROWTHS = [1, 2, 2, 2, 2];

interface GraphicsState {
  readonly program: SpriteProgram;
  readonly atlas: FrameAtlas;
  lampProgram: LampProgram | undefined;
}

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
  }

  release(): void {
    this.#gl.getExtension('WEBGL_lose_context')?.loseContext();
  }

  forgetFrames(): void {
    this.#graphics.atlas.restart(1);
    this.#drawnPicture = undefined;
  }

  resize(width: number, height: number): void {
    const { canvas } = this.#gl;
    canvas.width = width;
    canvas.height = height;
    this.#drawnCamera = undefined;
  }

  draw(picture: Picture, camera: Camera): void {
    const hasSameCamera = camera.x === this.#drawnCamera?.x && camera.y === this.#drawnCamera.y;
    if (hasSameCamera && this.#isDrawn(picture)) return;
    const { backdrop, lampLight, layers, light } = picture;
    if (layers !== this.#drawnPicture?.layers) this.#uploadInstances(picture);
    this.#drawnCamera = camera;
    this.#drawnPicture = { backdrop, lampLight, layers, light };
    const gl = this.#gl;
    gl.viewport(0, 0, gl.canvas.width, gl.canvas.height);
    this.#chooseBackdrop(backdrop);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.STENCIL_BUFFER_BIT);
    this.#chooseProgram(picture, camera);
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

  #chooseProgram({ lampLight, light }: Picture, camera: Camera): void {
    const graphics = this.#graphics;
    if (!lampLight) {
      graphics.program.use(camera, light);
      return;
    }
    graphics.lampProgram ??= new LampProgram(this.#gl);
    graphics.lampProgram.use(camera, light, lampLight);
  }

  #uploadInstances(picture: Picture): void {
    const { atlas } = this.#graphics;
    this.#instances.fill(picture, atlas);
    for (const growth of ATLAS_GROWTHS) {
      if (!atlas.isFull) break;
      atlas.restart(atlas.pageCount * growth);
      this.#instances.fill(picture, atlas);
    }
    this.#gl.bufferData(this.#gl.ARRAY_BUFFER, this.#instances.bytes, this.#gl.DYNAMIC_DRAW);
  }

  #chooseBackdrop(color: number): void {
    if (this.#isSeeThrough) this.#gl.clearColor(0, 0, 0, 0);
    else this.#gl.clearColor(...splitColor(color), 1);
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
      program: new SpriteProgram(gl, roomLightSource),
      atlas: new FrameAtlas(gl),
      lampProgram: undefined,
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
