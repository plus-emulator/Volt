import { type DarkArea, MOST_BLOCKERS, MOST_LAMPS } from '@volt/scene';
import { INSTANCE_BYTES } from './instance-buffer.ts';
import { HALO_PIXELS, LIGHT_KINDS } from './light-kinds.ts';
import fragmentSource from './sprite.frag?raw';
import vertexSource from './sprite.vert?raw';

const HEADER = '#version 300 es\nprecision highp float;\nprecision highp int;\nprecision highp sampler2DArray;\n';
const WHOLE_NUMBERS = Object.entries({ ...LIGHT_KINDS, MOST_LAMPS, MOST_BLOCKERS })
  .map(([name, value]) => `#define ${name.toUpperCase()} ${value}\n`)
  .join('');
const DEFINITIONS = `${HEADER}${WHOLE_NUMBERS}#define HALO_PIXELS float(${HALO_PIXELS})\n`;

const compileShader = (gl: WebGL2RenderingContext, type: GLenum, source: string): WebGLShader => {
  const shader = gl.createShader(type);
  if (!shader) throw new Error('The graphics context is lost');
  gl.shaderSource(shader, DEFINITIONS + source);
  gl.compileShader(shader);
  return shader;
};

export const splitColor = (color: number): readonly [red: number, green: number, blue: number] => [
  ((color >> 16) & 0xff) / 0xff,
  ((color >> 8) & 0xff) / 0xff,
  (color & 0xff) / 0xff,
];

export class SpriteProgram {
  readonly #gl: WebGL2RenderingContext;
  readonly #program: WebGLProgram;
  readonly #viewportSize: WebGLUniformLocation | null;
  readonly #cameraOffset: WebGLUniformLocation | null;
  readonly #roomLight: WebGLUniformLocation | null;
  readonly #darkPlace: WebGLUniformLocation | null;
  readonly #darkness: WebGLUniformLocation | null;

  constructor(gl: WebGL2RenderingContext, lightingSource: string) {
    this.#gl = gl;
    this.#program = gl.createProgram();
    gl.attachShader(this.#program, compileShader(gl, gl.VERTEX_SHADER, vertexSource));
    gl.attachShader(this.#program, compileShader(gl, gl.FRAGMENT_SHADER, lightingSource + fragmentSource));
    gl.linkProgram(this.#program);
    if (!gl.getProgramParameter(this.#program, gl.LINK_STATUS) && !gl.isContextLost()) {
      throw new Error(gl.getProgramInfoLog(this.#program) ?? 'The sprite program does not link');
    }
    this.#viewportSize = this.locateUniform('viewportSize');
    this.#cameraOffset = this.locateUniform('cameraOffset');
    this.#roomLight = this.locateUniform('roomLight');
    this.#darkPlace = this.locateUniform('darkPlace');
    this.#darkness = this.locateUniform('darkness');
  }

  locateUniform(name: string): WebGLUniformLocation | null {
    return this.#gl.getUniformLocation(this.#program, name);
  }

  use(camera: Camera, { darkArea, light }: Lighting): void {
    const { height, width } = this.#gl.canvas;
    const { x, y, zoom } = camera;
    this.#gl.useProgram(this.#program);
    this.#gl.uniform2f(this.#viewportSize, width / zoom, height / zoom);
    this.#gl.uniform2f(this.#cameraOffset, x, y);
    this.#gl.uniform3f(this.#roomLight, ...splitColor(light));
    if (darkArea) this.#placeDarkness(camera, darkArea);
  }

  #placeDarkness({ x, y, zoom }: Camera, { center, depth, edge, radius }: DarkArea): void {
    const { height } = this.#gl.canvas;
    const [left, bottom] = [(center.x + x) * zoom, height - (center.y + y) * zoom];
    this.#gl.uniform2f(this.#darkness, depth, edge);
    this.#gl.uniform4f(this.#darkPlace, left, bottom, radius.x * zoom, radius.y * zoom);
  }
}

export const describeInstances = (gl: WebGL2RenderingContext, firstInstance: number): void => {
  const start = firstInstance * INSTANCE_BYTES;
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, INSTANCE_BYTES, start);
  gl.vertexAttribPointer(1, 2, gl.FLOAT, false, INSTANCE_BYTES, start + 8);
  gl.vertexAttribPointer(2, 2, gl.FLOAT, false, INSTANCE_BYTES, start + 16);
  gl.vertexAttribPointer(3, 4, gl.FLOAT, false, INSTANCE_BYTES, start + 24);
  gl.vertexAttribIPointer(4, 4, gl.UNSIGNED_SHORT, INSTANCE_BYTES, start + 40);
  gl.vertexAttribIPointer(5, 2, gl.UNSIGNED_SHORT, INSTANCE_BYTES, start + 48);
  gl.vertexAttribPointer(6, 4, gl.UNSIGNED_BYTE, true, INSTANCE_BYTES, start + 52);
  gl.vertexAttribPointer(7, 4, gl.FLOAT, false, INSTANCE_BYTES, start + 56);
  gl.vertexAttribPointer(8, 4, gl.FLOAT, false, INSTANCE_BYTES, start + 72);
};

export interface Camera {
  readonly x: number;
  readonly y: number;
  readonly zoom: number;
}

export interface Lighting {
  readonly darkArea: DarkArea | undefined;
  readonly light: number;
}
