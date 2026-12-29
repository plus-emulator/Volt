import { INSTANCE_BYTES } from './instance-buffer.ts';
import fragmentSource from './sprite.frag?raw';
import vertexSource from './sprite.vert?raw';

const compileShader = (gl: WebGL2RenderingContext, type: GLenum, source: string): WebGLShader => {
  const shader = gl.createShader(type);
  if (!shader) throw new Error('The graphics context is lost');
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  return shader;
};

export class SpriteProgram {
  readonly #gl: WebGL2RenderingContext;
  readonly #program: WebGLProgram;
  readonly #viewportSize: WebGLUniformLocation | null;
  readonly #cameraOffset: WebGLUniformLocation | null;
  readonly #roomLight: WebGLUniformLocation | null;

  constructor(gl: WebGL2RenderingContext) {
    this.#gl = gl;
    this.#program = gl.createProgram();
    gl.attachShader(this.#program, compileShader(gl, gl.VERTEX_SHADER, vertexSource));
    gl.attachShader(this.#program, compileShader(gl, gl.FRAGMENT_SHADER, fragmentSource));
    gl.linkProgram(this.#program);
    if (!gl.getProgramParameter(this.#program, gl.LINK_STATUS) && !gl.isContextLost()) {
      throw new Error(gl.getProgramInfoLog(this.#program) ?? 'The sprite program does not link');
    }
    gl.useProgram(this.#program);
    this.#viewportSize = gl.getUniformLocation(this.#program, 'viewportSize');
    this.#cameraOffset = gl.getUniformLocation(this.#program, 'cameraOffset');
    this.#roomLight = gl.getUniformLocation(this.#program, 'roomLight');
  }

  setCamera({ x, y }: Camera): void {
    const { height, width } = this.#gl.canvas;
    this.#gl.uniform2f(this.#viewportSize, width, height);
    this.#gl.uniform2f(this.#cameraOffset, x, y);
  }

  setLight(color: number): void {
    this.#gl.uniform3f(
      this.#roomLight,
      ((color >> 16) & 0xff) / 0xff,
      ((color >> 8) & 0xff) / 0xff,
      (color & 0xff) / 0xff,
    );
  }

  describeInstances(firstInstance: number): void {
    const gl = this.#gl;
    const start = firstInstance * INSTANCE_BYTES;
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, INSTANCE_BYTES, start);
    gl.vertexAttribPointer(1, 2, gl.FLOAT, false, INSTANCE_BYTES, start + 8);
    gl.vertexAttribPointer(2, 2, gl.FLOAT, false, INSTANCE_BYTES, start + 16);
    gl.vertexAttribPointer(3, 4, gl.FLOAT, false, INSTANCE_BYTES, start + 24);
    gl.vertexAttribIPointer(4, 4, gl.UNSIGNED_SHORT, INSTANCE_BYTES, start + 40);
    gl.vertexAttribIPointer(5, 2, gl.UNSIGNED_SHORT, INSTANCE_BYTES, start + 48);
    gl.vertexAttribPointer(6, 4, gl.UNSIGNED_BYTE, true, INSTANCE_BYTES, start + 52);
  }
}

export interface Camera {
  readonly x: number;
  readonly y: number;
}
