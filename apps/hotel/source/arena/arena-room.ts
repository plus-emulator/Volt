import {
  type ArenaObject,
  type ArenaState,
  type Contestant,
  type Impact,
  type Snowball,
  UNITS_PER_TILE,
} from '@volt/snowstorm';
import { type ArenaPlan, FloorPlan, PLAIN_FURNITURE, type Position, Room } from '@volt/world';
import type { ArenaTypes } from './arena-art.ts';
import { SCENERY_CLASS } from './arena-scenery.ts';
import { SUBTURN_MILLISECONDS } from './arena-playback.ts';
import { isSamePortrait, portrayContestant } from './contestant-avatar.ts';
import { isContestant } from './find-contestant.ts';

const UNITS_PER_HEIGHT = UNITS_PER_TILE / 2;
const SPLASH_SUBTURNS = 4;
const RAY_GUN_SUBTURNS = 10;
const SNOWBALL_STATES = { flying: '0', splashing: '1', shadow: '2' };
const EMPTY_WALL = 0;
const WHOLE_FLOOR = 0;

interface Place {
  readonly x: number;
  readonly y: number;
  readonly z: number;
}

const locatePlace = ({ x, y, z }: Place): Position => ({
  x: x / UNITS_PER_TILE,
  y: y / UNITS_PER_TILE,
  z: z / UNITS_PER_HEIGHT,
});

const listSnowballIds = (snowballId: number): readonly [ballId: number, shadowId: number] => [
  -2 * snowballId - 1,
  -2 * snowballId - 2,
];

const findFurnitureState = (object: Exclude<ArenaObject, Contestant | Snowball>): number => {
  if (object.kind === 'tree') return object.hits;
  return object.kind === 'machine' ? object.snowballCount : object.mostSnowballs - object.snowballCount;
};

interface ArenaRoomOptions {
  readonly types: ArenaTypes;
  readonly ownPlayerId: number;
}

export class ArenaRoom {
  readonly room = new Room();
  readonly #types: ArenaTypes;
  readonly #ownPlayerId: number;
  readonly #endings = new Map<number, { subturnsLeft: number; readonly finish: () => void }>();
  #snowballIds: ReadonlySet<number> = new Set();
  #aimedId: number | undefined;

  constructor({ ownPlayerId, types }: ArenaRoomOptions) {
    this.#types = types;
    this.#ownPlayerId = ownPlayerId;
  }

  furnish({ furniture, heightmap, length, width }: ArenaPlan): void {
    this.room.decorate({ hasHiddenWalls: true });
    this.room.hideArea(WHOLE_FLOOR, { x: 0, y: 0, width, length, isInverted: false });
    this.room.buildFloor(new FloorPlan(heightmap), EMPTY_WALL);
    for (const { altitude, className, id, rotation, x, y } of furniture) {
      if (className === SCENERY_CLASS) continue;
      this.room.placeFloorFurniture({
        ...PLAIN_FURNITURE,
        id,
        typeId: this.#types.find(className),
        position: { x, y, z: altitude / UNITS_PER_HEIGHT },
        rotation,
        state: '0',
      });
    }
  }

  aimAt(contestantId: number | undefined): void {
    this.#aimedId = contestantId;
  }

  show({ firedRayGunIds, impacts, objects }: ArenaState, startedAt: number): void {
    this.#runEndings();
    for (const object of objects) this.#showObject(object, startedAt);
    this.#removeMissing(objects);
    for (const impact of impacts) this.#splash(impact);
    for (const id of firedRayGunIds) this.#flash(id);
  }

  #showObject(object: ArenaObject, startedAt: number): void {
    if (object.kind === 'contestant') this.#showContestant(object, startedAt);
    else if (object.kind === 'snowball') this.#showSnowball(object, startedAt);
    else this.#changeState(object.furnitureId, String(findFurnitureState(object)));
  }

  #showContestant(contestant: Contestant, startedAt: number): void {
    const { activity, id, playerId } = contestant;
    const known = this.room.avatars.get(id);
    const isHittable = activity === 'ready' || activity === 'making';
    const look = { startedAt, isOwn: playerId === this.#ownPlayerId, isAimedAt: isHittable && id === this.#aimedId };
    const portrait = portrayContestant(contestant, look, known);
    if (!known || !isSamePortrait(portrait, known)) this.room.addAvatar(portrait);
  }

  #showSnowball(snowball: Snowball, startedAt: number): void {
    const [ballId, shadowId] = listSnowballIds(snowball.id);
    const place = locatePlace(snowball);
    this.#moveSnowball({ id: ballId, state: SNOWBALL_STATES.flying, position: place }, startedAt);
    this.#moveSnowball({ id: shadowId, state: SNOWBALL_STATES.shadow, position: { ...place, z: 0 } }, startedAt);
  }

  #moveSnowball(
    { id, position, state }: { readonly id: number; readonly position: Position; readonly state: string },
    startedAt: number,
  ): void {
    const origin = this.room.floorFurniture.get(id)?.position ?? position;
    this.room.placeFloorFurniture({
      ...PLAIN_FURNITURE,
      id,
      typeId: this.#types.snowball,
      position,
      rotation: 0,
      state,
      step: { origin, startedAt, milliseconds: SUBTURN_MILLISECONDS },
    });
  }

  #removeMissing(objects: ArenaState['objects']): void {
    const contestantIds = new Set(objects.filter(isContestant).map(({ id }) => id));
    for (const id of this.room.avatars.keys()) if (!contestantIds.has(id)) this.room.removeAvatar(id);
    const snowballIds = new Set(objects.filter(({ kind }) => kind === 'snowball').map(({ id }) => id));
    for (const id of this.#snowballIds.difference(snowballIds)) {
      for (const furnitureId of listSnowballIds(id)) this.room.removeFurniture({ kind: 'floor', id: furnitureId });
    }
    this.#snowballIds = snowballIds;
  }

  #splash(impact: Impact): void {
    const [id] = listSnowballIds(impact.snowballId);
    this.room.placeFloorFurniture({
      ...PLAIN_FURNITURE,
      id,
      typeId: this.#types.snowball,
      position: locatePlace(impact),
      rotation: 0,
      state: SNOWBALL_STATES.splashing,
    });
    this.#endings.set(id, {
      subturnsLeft: SPLASH_SUBTURNS,
      finish: () => this.room.removeFurniture({ kind: 'floor', id }),
    });
  }

  #flash(rayGunId: number): void {
    this.#changeState(rayGunId, '1');
    this.#endings.set(rayGunId, { subturnsLeft: RAY_GUN_SUBTURNS, finish: () => this.#changeState(rayGunId, '0') });
  }

  #runEndings(): void {
    for (const [id, ending] of this.#endings) {
      ending.subturnsLeft -= 1;
      if (ending.subturnsLeft > 0) continue;
      this.#endings.delete(id);
      ending.finish();
    }
  }

  #changeState(id: number, state: string): void {
    if (this.room.floorFurniture.get(id)?.state !== state) this.room.changeFloorFurniture(id, { state });
  }
}
