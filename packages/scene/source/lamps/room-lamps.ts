import { locate, type Position } from '@volt/world';
import type { PlacedFurniture } from '../furniture/furniture-display.ts';
import { HEIGHT_UNIT, TILE_HALF_HEIGHT } from '../projection.ts';
import type { Sprite, SpriteImage } from '../sprite.ts';
import {
  type Lamp,
  type LampLight,
  type LampSettings,
  type LightShape,
  MOST_BLOCKERS,
  MOST_LAMPS,
} from './lamp-light.ts';
import { type LampSwitch, LampSwitches } from './lamp-switches.ts';
import { shapeBody, shapeFloorFurniture, shapeWallFurniture } from './light-shapes.ts';

interface RoomContents {
  readonly floorFurniture: Iterable<PlacedFurniture>;
  readonly wallFurniture: Iterable<PlacedFurniture>;
  readonly avatars: Iterable<{ readonly position: Position; readonly sprites: readonly Sprite[] }>;
}

const LOWEST_BULB = 0.3;

const measureNearestLamp = (lamps: readonly Lamp[], { place }: LightShape): number =>
  lamps.reduce(
    (nearest, { bulb }) => Math.min(nearest, (bulb.x - place.x) ** 2 + (bulb.y - place.y) ** 2),
    Number.POSITIVE_INFINITY,
  );

const findBlockers = (lamps: readonly Lamp[], shapes: Iterable<LightShape>, reach: number): readonly LightShape[] =>
  Array.from(shapes)
    .filter(({ kind }) => kind === 'box' || kind === 'body')
    .map((shape) => ({ shape, squaredDistance: measureNearestLamp(lamps, shape) }))
    .filter(({ squaredDistance }) => squaredDistance < reach ** 2)
    .toSorted((first, second) => first.squaredDistance - second.squaredDistance)
    .slice(0, MOST_BLOCKERS)
    .map(({ shape }) => shape);

const placeLamp = ({ bulb, level }: LampSwitch, position: Position, place: Position): Lamp => {
  const drop = (place.x - position.x + place.y - position.y) * TILE_HALF_HEIGHT;
  const height = Math.max((bulb.rise + drop) / HEIGHT_UNIT, LOWEST_BULB);
  return { bulb: { ...place, z: place.z + height }, color: bulb.color, level };
};

export class RoomLamps {
  readonly #onChange: () => void;
  readonly #switches = new LampSwitches();
  readonly #knownShapes = new WeakMap<readonly Sprite[], LightShape>();
  #settings: LampSettings | undefined;
  #light: LampLight | undefined;

  constructor(onChange: () => void) {
    this.#onChange = onChange;
  }

  get light(): LampLight | undefined {
    return this.#light;
  }

  get nextChangeAt(): number {
    return this.#switches.isFading ? 0 : Number.POSITIVE_INFINITY;
  }

  readonly showLamps = (settings: LampSettings): (() => void) => {
    this.#follow(settings);
    return () => this.#follow(undefined);
  };

  update({ avatars, floorFurniture, wallFurniture }: RoomContents, now: number): void {
    if (!this.#settings) {
      this.#light = undefined;
      this.#switches.clear();
      return;
    }
    const placedFurniture = [...floorFurniture];
    this.#switches.fade(placedFurniture, this.#settings, now);
    this.#light = this.#switches.hasLight
      ? this.#cast({ avatars, wallFurniture, floorFurniture: placedFurniture }, this.#settings, now)
      : undefined;
  }

  #follow(settings: LampSettings | undefined): void {
    this.#settings = settings;
    this.#onChange();
  }

  #cast({ avatars, floorFurniture, wallFurniture }: RoomContents, settings: LampSettings, now: number): LampLight {
    const lamps: Lamp[] = [];
    const shapes = new Map<readonly SpriteImage[], LightShape>();
    const addShape = (sprites: readonly Sprite[], shape: LightShape): void => {
      for (const { images } of sprites) shapes.set(images, shape);
    };
    for (const { furniture, look, sprites } of floorFurniture) {
      const position = locate(furniture, now);
      const shape = this.#remember(sprites, () =>
        shapeFloorFurniture({ ...furniture, position }, look.art.size, sprites),
      );
      const lampSwitch = this.#switches.find(furniture.id);
      const isLit = lampSwitch !== undefined && lampSwitch.level > 0 && lamps.length < MOST_LAMPS;
      if (isLit) lamps.push(placeLamp(lampSwitch, position, shape.place));
      addShape(sprites, isLit ? { ...shape, kind: 'lamp', size: { x: lampSwitch.level, y: 0, z: 0 } } : shape);
    }
    for (const { furniture, sprites } of wallFurniture) {
      addShape(
        sprites,
        this.#remember(sprites, () => shapeWallFurniture(furniture)),
      );
    }
    for (const { position, sprites } of avatars) {
      const shape = this.#remember(sprites, () => shapeBody(position, sprites));
      addShape(sprites, shape);
    }
    return { settings, lamps, blockers: findBlockers(lamps, new Set(shapes.values()), settings.reach), shapes };
  }

  #remember(sprites: readonly Sprite[], measure: () => LightShape): LightShape {
    const shape = this.#knownShapes.get(sprites) ?? measure();
    this.#knownShapes.set(sprites, shape);
    return shape;
  }
}
