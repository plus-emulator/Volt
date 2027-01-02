import { locate, type Position, Subscribable } from '@volt/world';
import type { CastMember } from '../avatar/avatar-cast.ts';
import type { Furnishings } from '../furniture/furnishings.ts';
import type { FurnitureChange, RedrawnFurniture } from '../furniture/furniture-display.ts';
import type { PlacedFurniture } from '../furniture/play-furniture.ts';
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
  readonly furnitureChange: FurnitureChange;
  readonly furnishings: Furnishings;
  readonly avatars: readonly CastMember[];
}

interface NearShape {
  readonly shape: LightShape;
  readonly squaredDistance: number;
}

interface FurnitureLight extends Pick<LampLight, 'lamps' | 'blockers'> {
  readonly nearShapes: readonly NearShape[];
}

const LOWEST_BULB = 0.3;

const measureNearestLamp = (lamps: readonly Lamp[], { place }: LightShape): number =>
  lamps.reduce(
    (nearest, { bulb }) => Math.min(nearest, (bulb.x - place.x) ** 2 + (bulb.y - place.y) ** 2),
    Number.POSITIVE_INFINITY,
  );

const findNearShapes = (lamps: readonly Lamp[], shapes: readonly LightShape[], reach: number): readonly NearShape[] =>
  shapes
    .map((shape) => ({ shape, squaredDistance: measureNearestLamp(lamps, shape) }))
    .filter(({ squaredDistance }) => squaredDistance < reach ** 2);

const compareShapes = (first: NearShape, second: NearShape): number =>
  first.squaredDistance - second.squaredDistance ||
  first.shape.place.x - second.shape.place.x ||
  first.shape.place.y - second.shape.place.y ||
  first.shape.place.z - second.shape.place.z;

const chooseBlockers = (nearShapes: readonly NearShape[]): readonly LightShape[] =>
  nearShapes
    .filter(({ shape: { kind } }) => kind === 'box' || kind === 'body')
    .toSorted(compareShapes)
    .slice(0, MOST_BLOCKERS)
    .map(({ shape }) => shape);

const placeLamp = ({ bulb, level }: LampSwitch, position: Position, place: Position): Lamp => {
  const drop = (place.x - position.x + place.y - position.y) * TILE_HALF_HEIGHT;
  const height = Math.max((bulb.rise + drop) / HEIGHT_UNIT, LOWEST_BULB);
  return { bulb: { ...place, z: place.z + height }, color: bulb.color, level };
};

const shapeOnFloor = ({ furniture, look, sprites }: PlacedFurniture, now: number): LightShape =>
  shapeFloorFurniture({ ...furniture, position: locate(furniture, now) }, look.art.size, sprites);

const isSamePosition = (first: Position, second: Position): boolean =>
  first.x === second.x && first.y === second.y && first.z === second.z;

const isSameShape = (first: LightShape, second: LightShape): boolean =>
  first.kind === second.kind && isSamePosition(first.place, second.place) && isSamePosition(first.size, second.size);

export class RoomLamps extends Subscribable {
  readonly #switches = new LampSwitches();
  #knownShapes = new WeakMap<readonly Sprite[], LightShape>();
  #shapes = new WeakMap<readonly SpriteImage[], LightShape>();
  #furnitureLight: FurnitureLight | undefined;
  #settings: LampSettings | undefined;
  #light: LampLight | undefined;
  #castFurnitureLight: FurnitureLight | undefined;
  #castAvatars: RoomContents['avatars'] | undefined;
  #updatedAt = 0;
  #hasNewSettings = false;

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

  update({ avatars, furnishings, furnitureChange }: RoomContents, now: number): void {
    if (!this.#settings) {
      this.#light = undefined;
      this.#switches.clear();
      return;
    }
    const elapsed = now - this.#updatedAt;
    this.#updatedAt = now;
    if (this.#mustLightAgain(furnitureChange, this.#settings, now)) {
      this.#hasNewSettings = false;
      this.#switches.fade([...furnishings.floor.placedFurniture], this.#settings, elapsed);
      this.#furnitureLight = this.#switches.hasLight
        ? this.#lightFurniture(furnishings, this.#settings, now)
        : undefined;
    }
    if (this.#furnitureLight === this.#castFurnitureLight && avatars === this.#castAvatars) return;
    this.#castFurnitureLight = this.#furnitureLight;
    this.#castAvatars = avatars;
    this.#light = this.#furnitureLight && this.#cast(this.#furnitureLight, avatars, this.#settings);
  }

  #mustLightAgain(
    { hasLostFurniture, redrawnFurniture }: FurnitureChange,
    settings: LampSettings,
    now: number,
  ): boolean {
    if (hasLostFurniture || this.#hasNewSettings || this.#switches.isFading) return true;
    if (redrawnFurniture.some((redrawn) => this.#switches.isOutdated(redrawn, settings))) return true;
    return this.#furnitureLight !== undefined && !redrawnFurniture.every((redrawn) => this.#reshape(redrawn, now));
  }

  #follow(settings: LampSettings | undefined): void {
    this.#settings = settings;
    this.#hasNewSettings = true;
    this.#knownShapes = new WeakMap();
    this.#shapes = new WeakMap();
    this.announce();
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
      blockers: chooseBlockers(findNearShapes(lamps, [...blockers, ...bodies], settings.reach)),
      shapes: this.#shapes,
    };
  }

  #lightFurniture({ floor, wall }: Furnishings, { reach }: LampSettings, now: number): FurnitureLight {
    const shining = new Map<number, Lamp | undefined>(
      this.#switches.listShining(MOST_LAMPS).map((id) => [id, undefined]),
    );
    const shapes: LightShape[] = [];
    for (const placed of floor.placedFurniture) {
      const { furniture, sprites } = placed;
      const position = locate(furniture, now);
      const shape = this.#remember(sprites, () => shapeOnFloor(placed, now));
      const lampSwitch = this.#switches.find(furniture.id);
      const isLit = lampSwitch !== undefined && shining.has(furniture.id);
      if (isLit) shining.set(furniture.id, placeLamp(lampSwitch, position, shape.place));
      else shapes.push(shape);
      if (lampSwitch) {
        this.#shine(sprites, isLit ? { ...shape, kind: 'lamp', size: { x: lampSwitch.level, y: 0, z: 0 } } : shape);
      }
    }
    for (const { furniture, sprites } of wall.placedFurniture) {
      this.#remember(sprites, () => shapeWallFurniture(furniture));
    }
    const lamps = [...shining.values()].filter((lamp) => lamp !== undefined);
    const nearShapes = findNearShapes(lamps, shapes, reach);
    return { lamps, nearShapes, blockers: chooseBlockers(nearShapes) };
  }

  #reshape({ kind, placed, previousSprites }: RedrawnFurniture, now: number): boolean {
    const known = this.#knownShapes.get(previousSprites);
    const measured = kind === 'wall' ? shapeWallFurniture(placed.furniture) : shapeOnFloor(placed, now);
    if (!known || !isSamePosition(measured.place, known.place)) return false;
    const shape = isSameShape(measured, known) ? known : measured;
    const shown = previousSprites.map(({ images }) => this.#shapes.get(images)).find((shone) => shone?.kind === 'lamp');
    this.#knownShapes.set(placed.sprites, shape);
    this.#shine(placed.sprites, shown ?? shape);
    if (shape !== known) this.#replaceShape(known, shape);
    return true;
  }

  #replaceShape(known: LightShape, shape: LightShape): void {
    if (!this.#furnitureLight) return;
    const { lamps, nearShapes } = this.#furnitureLight;
    const place = nearShapes.findIndex((near) => near.shape === known);
    const near = nearShapes[place];
    if (!near) return;
    const newShapes = nearShapes.with(place, { ...near, shape });
    this.#furnitureLight = { lamps, nearShapes: newShapes, blockers: chooseBlockers(newShapes) };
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
