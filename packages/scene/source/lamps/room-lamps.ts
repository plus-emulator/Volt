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
  readonly hasNewFurniture: boolean;
  readonly floorFurniture: Iterable<PlacedFurniture>;
  readonly wallFurniture: Iterable<PlacedFurniture>;
  readonly avatars: Iterable<{ readonly position: Position; readonly sprites: readonly Sprite[] }>;
}

type FurnitureLight = Pick<LampLight, 'lamps' | 'blockers'>;

const LOWEST_BULB = 0.3;

const measureNearestLamp = (lamps: readonly Lamp[], { place }: LightShape): number =>
  lamps.reduce(
    (nearest, { bulb }) => Math.min(nearest, (bulb.x - place.x) ** 2 + (bulb.y - place.y) ** 2),
    Number.POSITIVE_INFINITY,
  );

const findBlockers = (lamps: readonly Lamp[], shapes: readonly LightShape[], reach: number): readonly LightShape[] =>
  shapes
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
  #knownShapes = new WeakMap<readonly Sprite[], LightShape>();
  #shapes = new WeakMap<readonly SpriteImage[], LightShape>();
  #furnitureLight: FurnitureLight | undefined;
  #settings: LampSettings | undefined;
  #light: LampLight | undefined;
  #updatedAt = 0;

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

  update({ avatars, hasNewFurniture, ...furniture }: RoomContents, now: number): void {
    if (!this.#settings) {
      this.#light = undefined;
      this.#switches.clear();
      return;
    }
    const elapsed = now - this.#updatedAt;
    this.#updatedAt = now;
    if (hasNewFurniture || this.#switches.isFading) {
      const floorFurniture = [...furniture.floorFurniture];
      this.#switches.fade(floorFurniture, this.#settings, elapsed);
      this.#furnitureLight = this.#switches.hasLight
        ? this.#lightFurniture({ ...furniture, floorFurniture }, this.#settings, now)
        : undefined;
    }
    this.#light = this.#furnitureLight && this.#cast(this.#furnitureLight, avatars, this.#settings);
  }

  #follow(settings: LampSettings | undefined): void {
    this.#settings = settings;
    this.#knownShapes = new WeakMap();
    this.#shapes = new WeakMap();
    this.#onChange();
  }

  #cast({ blockers, lamps }: FurnitureLight, avatars: RoomContents['avatars'], settings: LampSettings): LampLight {
    const bodies: LightShape[] = [];
    for (const { position, sprites } of avatars) {
      const shape = this.#remember(sprites, () => shapeBody(position, sprites));
      this.#shine(sprites, shape);
      if (sprites.length > 0) bodies.push(shape);
    }
    return {
      settings,
      lamps,
      blockers: findBlockers(lamps, [...blockers, ...bodies], settings.reach),
      shapes: this.#shapes,
    };
  }

  #lightFurniture(
    { floorFurniture, wallFurniture }: Pick<RoomContents, 'floorFurniture' | 'wallFurniture'>,
    { reach }: LampSettings,
    now: number,
  ): FurnitureLight {
    const lamps: Lamp[] = [];
    const shapes: LightShape[] = [];
    for (const { furniture, look, sprites } of floorFurniture) {
      const position = locate(furniture, now);
      const shape = this.#remember(sprites, () =>
        shapeFloorFurniture({ ...furniture, position }, look.art.size, sprites),
      );
      const lampSwitch = this.#switches.find(furniture.id);
      const isLit = lampSwitch !== undefined && lampSwitch.level > 0 && lamps.length < MOST_LAMPS;
      if (isLit) lamps.push(placeLamp(lampSwitch, position, shape.place));
      else shapes.push(shape);
      if (lampSwitch) {
        this.#shine(sprites, isLit ? { ...shape, kind: 'lamp', size: { x: lampSwitch.level, y: 0, z: 0 } } : shape);
      }
    }
    for (const { furniture, sprites } of wallFurniture) {
      this.#remember(sprites, () => shapeWallFurniture(furniture));
    }
    return { lamps, blockers: findBlockers(lamps, shapes, reach) };
  }

  #remember(sprites: readonly Sprite[], measure: () => LightShape): LightShape {
    const knownShape = this.#knownShapes.get(sprites);
    if (knownShape) return knownShape;
    const shape = measure();
    this.#knownShapes.set(sprites, shape);
    this.#shine(sprites, shape);
    return shape;
  }

  #shine(sprites: readonly Sprite[], shape: LightShape): void {
    for (const { images } of sprites) this.#shapes.set(images, shape);
  }
}
