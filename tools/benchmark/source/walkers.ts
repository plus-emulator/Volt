import { type Avatar, type Room, STEP_MILLISECONDS, type Tile } from '@volt/world';
import { choose, createRandom } from './random.ts';

const WALK_SEED = 5;
const TURN_SHARE = 0.2;
const STEPS_BY_ROTATION: readonly Tile[] = [
  { x: 0, y: -1 },
  { x: 1, y: -1 },
  { x: 1, y: 0 },
  { x: 1, y: 1 },
  { x: 0, y: 1 },
  { x: -1, y: 1 },
  { x: -1, y: 0 },
  { x: -1, y: -1 },
];

const nameTile = ({ x, y }: Tile): string => `${x},${y}`;

export class Walkers {
  readonly #room: Room;
  readonly #freeTiles: ReadonlySet<string>;
  readonly #random = createRandom(WALK_SEED);

  constructor(room: Room, freeTiles: readonly Tile[]) {
    this.#room = room;
    this.#freeTiles = new Set(freeTiles.map(nameTile));
  }

  step(now: number): void {
    for (const avatar of this.#room.avatars.values()) if (avatar.danceNumber === 0) this.#walk(avatar, now);
  }

  #walk({ bodyRotation, position, roomIndex }: Avatar, now: number): void {
    const ways = STEPS_BY_ROTATION.map(({ x, y }, rotation) => ({
      rotation,
      tile: { x: position.x + x, y: position.y + y, z: 0 },
    })).filter(({ tile }) => this.#freeTiles.has(nameTile(tile)));
    if (ways.length === 0) return;
    const isTurning = this.#random() < TURN_SHARE;
    const straight = isTurning ? undefined : ways.find(({ rotation }) => rotation === bodyRotation);
    const { rotation, tile } = straight ?? choose(this.#random, ways);
    this.#room.changeAvatar(roomIndex, {
      position: tile,
      step: { origin: position, startedAt: now, milliseconds: STEP_MILLISECONDS },
      posture: 'walk',
      bodyRotation: rotation,
      headRotation: rotation,
    });
  }
}
