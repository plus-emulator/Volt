import type { LampLight } from '@volt/scene';
import { LampProgram } from './lamp-program.ts';
import roomLightSource from './room-light.glsl?raw';
import { type RoomShift, type Lighting, SpriteProgram } from './sprite-program.ts';

export class RoomPrograms {
  readonly #gl: WebGL2RenderingContext;
  readonly #darknessSource: string;
  readonly #spriteProgram: SpriteProgram;
  #lampProgram: LampProgram | undefined;

  constructor(gl: WebGL2RenderingContext, darknessSource: string) {
    this.#gl = gl;
    this.#darknessSource = darknessSource;
    this.#spriteProgram = new SpriteProgram(gl, roomLightSource + darknessSource);
  }

  use(shift: RoomShift, lighting: Lighting, lampLight: LampLight | undefined): void {
    if (!lampLight) {
      this.#spriteProgram.use(shift, lighting);
      return;
    }
    this.#lampProgram ??= new LampProgram(this.#gl, this.#darknessSource);
    this.#lampProgram.use(shift, lighting, lampLight);
  }
}
