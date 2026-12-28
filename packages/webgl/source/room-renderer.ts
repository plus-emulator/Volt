import type { PixelSheet } from '@volt/assets';
import type { SceneLayer } from '@volt/scene';
import { FrameAtlas } from './frame-atlas.ts';
import { type BlendGroup, InstanceBuffer } from './instance-buffer.ts';
import { type Camera, SpriteProgram } from './sprite-program.ts';

const ATTRIBUTE_COUNT = 7;
const QUAD_VERTICES = 4;
const ATLAS_GROWTHS = [1, 2, 2, 2, 2];

interface GraphicsState {
  readonly program: SpriteProgram;
  readonly atlas: FrameAtlas;
}

export class RoomRenderer {
  readonly #gl: WebGL2RenderingContext;
  readonly #findSheet: (sheetName: string) => PixelSheet | undefined;
  readonly #instances = new InstanceBuffer();
  #graphics: GraphicsState;
  #uploadedLayers: readonly SceneLayer[] | undefined;
  #drawnCamera: Camera | undefined;

  constructor(canvas: HTMLCanvasElement, findSheet: (sheetName: string) => PixelSheet | undefined) {
    const gl = canvas.getContext('webgl2', { alpha: false, antialias: false, depth: false, stencil: true });
    if (!gl) throw new Error('This browser has no WebGL2');
    this.#gl = gl;
    this.#findSheet = findSheet;
    this.#graphics = this.#createGraphics();
  }

  get textureBytes(): number {
    return this.#graphics.atlas.byteLength;
  }

  restoreGraphics(): void {
    this.#graphics = this.#createGraphics();
    this.#uploadedLayers = undefined;
  }

  resize(width: number, height: number): void {
    const { canvas } = this.#gl;
    canvas.width = width;
    canvas.height = height;
    this.#drawnCamera = undefined;
  }

  draw(layers: readonly SceneLayer[], camera: Camera): void {
    const hasNewLayers = layers !== this.#uploadedLayers;
    if (!hasNewLayers && camera.x === this.#drawnCamera?.x && camera.y === this.#drawnCamera.y) return;
    if (hasNewLayers) this.#uploadInstances(layers);
    this.#drawnCamera = camera;
    const gl = this.#gl;
    gl.viewport(0, 0, gl.canvas.width, gl.canvas.height);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.STENCIL_BUFFER_BIT);
    this.#graphics.program.setCamera(camera);
    for (const { blendGroup, count, start } of this.#instances.runs) {
      this.#chooseBlending(blendGroup);
      this.#chooseStencil(blendGroup);
      this.#graphics.program.describeInstances(start);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, QUAD_VERTICES, count);
    }
  }

  #uploadInstances(layers: readonly SceneLayer[]): void {
    const { atlas } = this.#graphics;
    this.#instances.fill(layers, atlas);
    for (const growth of ATLAS_GROWTHS) {
      if (!atlas.isFull) break;
      atlas.restart(growth);
      this.#instances.fill(layers, atlas);
    }
    this.#gl.bufferData(this.#gl.ARRAY_BUFFER, this.#instances.bytes, this.#gl.DYNAMIC_DRAW);
    this.#uploadedLayers = layers;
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
    const graphics = { program: new SpriteProgram(gl), atlas: new FrameAtlas(gl, this.#findSheet) };
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    for (let attribute = 0; attribute < ATTRIBUTE_COUNT; attribute += 1) {
      gl.enableVertexAttribArray(attribute);
      gl.vertexAttribDivisor(attribute, 1);
    }
    gl.enable(gl.BLEND);
    gl.enable(gl.STENCIL_TEST);
    gl.clearColor(0, 0, 0, 1);
    return graphics;
  }
}
