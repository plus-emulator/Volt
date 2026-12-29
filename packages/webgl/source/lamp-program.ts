import { type LampLight, MOST_BLOCKERS, MOST_LAMPS } from '@volt/scene';
import lampLightSource from './lamp-light.glsl?raw';
import { type RoomShift, type Lighting, SpriteProgram, splitColor } from './sprite-program.ts';

const TILES_PER_HEIGHT = 0.8165;
const LAMP_STRENGTH = 3;
const HALO_STRENGTH = 0.34;

const locateUniforms = (program: SpriteProgram) => ({
  dimmedLight: program.locateUniform('dimmedLight'),
  reach: program.locateUniform('reach'),
  haloStrength: program.locateUniform('haloStrength'),
  lampCount: program.locateUniform('lampCount'),
  lampPlaces: program.locateUniform('lampPlaces'),
  lampColors: program.locateUniform('lampColors'),
  blockerCount: program.locateUniform('blockerCount'),
  blockerPlaces: program.locateUniform('blockerPlaces'),
  blockerSizes: program.locateUniform('blockerSizes'),
});

export class LampProgram {
  readonly #gl: WebGL2RenderingContext;
  readonly #program: SpriteProgram;
  readonly #uniforms: ReturnType<typeof locateUniforms>;
  readonly #lampPlaces = new Float32Array(MOST_LAMPS * 3);
  readonly #lampColors = new Float32Array(MOST_LAMPS * 3);
  readonly #blockerPlaces = new Float32Array(MOST_BLOCKERS * 4);
  readonly #blockerSizes = new Float32Array(MOST_BLOCKERS * 3);

  constructor(gl: WebGL2RenderingContext, darknessSource: string) {
    this.#gl = gl;
    this.#program = new SpriteProgram(gl, lampLightSource + darknessSource);
    this.#uniforms = locateUniforms(this.#program);
  }

  use(shift: RoomShift, lighting: Lighting, lampLight: LampLight): void {
    this.#program.use(shift, lighting);
    this.#dimRoom(lighting.light, lampLight);
    this.#placeLamps(lampLight);
    this.#placeBlockers(lampLight);
  }

  #dimRoom(roomLight: number, { lamps, settings }: LampLight): void {
    const brightestLevel = Math.max(...lamps.map(({ level }) => level));
    const dimmedChannel = 1 - settings.dimming * brightestLevel;
    const [red, green, blue] = splitColor(roomLight);
    this.#gl.uniform3f(
      this.#uniforms.dimmedLight,
      Math.min(red, dimmedChannel),
      Math.min(green, dimmedChannel),
      Math.min(blue, dimmedChannel),
    );
  }

  #placeLamps({ lamps, settings }: LampLight): void {
    const gl = this.#gl;
    for (const [lampNumber, { bulb, color, level }] of lamps.entries()) {
      const strength = settings.brightness * LAMP_STRENGTH * level;
      this.#lampPlaces.set([bulb.x, bulb.y, bulb.z * TILES_PER_HEIGHT], lampNumber * 3);
      this.#lampColors.set(
        color.map((channel) => channel * strength),
        lampNumber * 3,
      );
    }
    gl.uniform1i(this.#uniforms.lampCount, lamps.length);
    gl.uniform1f(this.#uniforms.reach, settings.reach);
    gl.uniform1f(this.#uniforms.haloStrength, Math.min(HALO_STRENGTH * settings.brightness, 1));
    gl.uniform3fv(this.#uniforms.lampPlaces, this.#lampPlaces);
    gl.uniform3fv(this.#uniforms.lampColors, this.#lampColors);
  }

  #placeBlockers({ blockers }: LampLight): void {
    const gl = this.#gl;
    for (const [blockerNumber, { kind, place, size }] of blockers.entries()) {
      this.#blockerPlaces.set(
        [place.x, place.y, place.z * TILES_PER_HEIGHT, Number(kind === 'body')],
        blockerNumber * 4,
      );
      this.#blockerSizes.set([size.x, size.y, size.z * TILES_PER_HEIGHT], blockerNumber * 3);
    }
    gl.uniform1i(this.#uniforms.blockerCount, blockers.length);
    gl.uniform4fv(this.#uniforms.blockerPlaces, this.#blockerPlaces);
    gl.uniform3fv(this.#uniforms.blockerSizes, this.#blockerSizes);
  }
}
