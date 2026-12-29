export class ShrunkenPicture {
  readonly #gl: WebGL2RenderingContext;
  readonly #framebuffer: WebGLFramebuffer;
  readonly #colors: WebGLRenderbuffer;
  #width = 0;
  #height = 0;

  constructor(gl: WebGL2RenderingContext) {
    this.#gl = gl;
    this.#framebuffer = gl.createFramebuffer();
    this.#colors = gl.createRenderbuffer();
  }

  start(zoom: number): void {
    const gl = this.#gl;
    const width = Math.ceil(gl.canvas.width / zoom);
    const height = Math.ceil(gl.canvas.height / zoom);
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.#framebuffer);
    if (width !== this.#width || height !== this.#height) this.#resize(width, height);
    gl.viewport(0, 0, width, height);
  }

  finish(): void {
    const gl = this.#gl;
    const { height, width } = gl.canvas;
    gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, null);
    gl.blitFramebuffer(0, 0, this.#width, this.#height, 0, 0, width, height, gl.COLOR_BUFFER_BIT, gl.LINEAR);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  }

  #resize(width: number, height: number): void {
    const gl = this.#gl;
    this.#width = width;
    this.#height = height;
    gl.bindRenderbuffer(gl.RENDERBUFFER, this.#colors);
    gl.renderbufferStorage(gl.RENDERBUFFER, gl.RGBA8, width, height);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, this.#colors);
  }
}
