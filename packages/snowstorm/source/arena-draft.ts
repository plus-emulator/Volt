import type { Tile } from '@volt/world';
import { type Arena, findNeighbour, toTileNumber } from './arena.ts';
import type { ArenaBody, ArenaObject, Contestant, Snowball, SnowballSource } from './arena-objects.ts';

export interface Impact {
  readonly x: number;
  readonly y: number;
  readonly z: number;
  readonly snowballId: number;
  readonly throwerId: number;
  readonly target: 'ground' | 'obstacle' | 'contestant';
  readonly hurtId: number | undefined;
  readonly isKnockout: boolean;
}

export interface ArenaState {
  readonly turn: number;
  readonly objects: readonly Readonly<ArenaObject>[];
  readonly teamScores: readonly number[];
  readonly impacts: readonly Impact[];
  readonly firedRayGunIds: readonly number[];
}

const nameTile = ({ x, y }: Tile): string => `${x},${y}`;

const findOccupiedTile = (object: ArenaBody): Tile | undefined => {
  if (object.kind === 'contestant') return object.nextTile;
  const hasBody =
    object.kind === 'machine' ||
    (object.kind === 'tree' && object.hits < object.mostHits) ||
    (object.kind === 'pile' && object.snowballCount > 0);
  return hasBody ? { x: toTileNumber(object.x), y: toTileNumber(object.y) } : undefined;
};

export class ArenaDraft {
  readonly arena: Arena;
  readonly impacts: Impact[] = [];
  readonly firedRayGunIds: number[] = [];
  readonly #teamScores: number[];
  readonly #objects: Map<number, ArenaObject>;
  readonly #departed = new Map<number, ArenaObject>();
  readonly #leaving = new Set<ArenaObject>();
  readonly #occupants = new Map<string, ArenaBody>();

  constructor(arena: Arena, { objects, teamScores }: ArenaState) {
    this.arena = arena;
    this.#teamScores = [...teamScores];
    this.#objects = new Map(objects.map((object) => [object.id, { ...object }]));
    for (const object of this.#objects.values()) {
      if (object.kind !== 'snowball') this.occupy(findOccupiedTile(object), object);
    }
  }

  get objects(): Iterable<ArenaObject> {
    return this.#objects.values();
  }

  find(id: number): ArenaObject | undefined {
    return this.#objects.get(id) ?? this.#departed.get(id);
  }

  findContestant(id: number): Contestant | undefined {
    const object = this.find(id);
    return object?.kind === 'contestant' ? object : undefined;
  }

  findSource(id: number): SnowballSource | undefined {
    const object = this.find(id);
    return object?.kind === 'pile' || object?.kind === 'machine' ? object : undefined;
  }

  launch(snowball: Snowball): void {
    if (!this.#objects.has(snowball.id)) this.#objects.set(snowball.id, snowball);
  }

  occupy(tile: Tile | undefined, object: ArenaBody): void {
    if (tile && !this.#occupants.has(nameTile(tile))) this.#occupants.set(nameTile(tile), object);
  }

  vacate(tile: Tile): void {
    this.#occupants.delete(nameTile(tile));
  }

  vacateUnder({ x, y }: ArenaObject): void {
    this.vacate({ x: toTileNumber(x), y: toTileNumber(y) });
  }

  findOccupant(tile: Tile | undefined): ArenaBody | undefined {
    return tile && this.#occupants.get(nameTile(tile));
  }

  findOpenNeighbour(tile: Tile, rotation: number): Tile | undefined {
    const neighbour = findNeighbour(this.arena.findTile, tile, rotation);
    return neighbour && !neighbour.isBlocked && !this.findOccupant(neighbour) ? neighbour : undefined;
  }

  award({ team, throwerId }: Snowball, points: number): void {
    const thrower = this.#objects.get(throwerId);
    if (thrower?.kind === 'contestant') thrower.score += points;
    const place = team - 1;
    if (place in this.#teamScores) this.#teamScores[place] = (this.#teamScores[place] ?? 0) + points;
  }

  dismiss(object: ArenaObject): void {
    this.#leaving.add(object);
    this.#freeTile(object);
  }

  removeLeaving(): void {
    for (const object of this.#leaving) {
      this.#freeTile(object);
      this.#objects.delete(object.id);
      this.#departed.set(object.id, object);
    }
    this.#leaving.clear();
  }

  finishSubturn(turn: number): ArenaState {
    const state = {
      turn,
      objects: Array.from(this.#objects.values(), (object) => ({ ...object })),
      teamScores: [...this.#teamScores],
      impacts: [...this.impacts],
      firedRayGunIds: [...this.firedRayGunIds],
    };
    this.impacts.length = 0;
    this.firedRayGunIds.length = 0;
    return state;
  }

  #freeTile(object: ArenaObject): void {
    if (object.kind === 'contestant' && this.findOccupant(object.nextTile) === object) this.vacate(object.nextTile);
  }
}
