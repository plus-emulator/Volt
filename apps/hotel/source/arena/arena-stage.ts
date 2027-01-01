import type { ArenaPlan, OpenArena } from '@volt/world';
import { type ArtSources, RoomArt } from '../room-view/room-art.ts';
import { RoomCanvas } from '../room-view/room-canvas.ts';
import { ArenaTypes, createArenaArtSources } from './arena-art.ts';
import { type ArenaScenery, createArenaScenery } from './arena-scenery.ts';
import { ArenaRoom } from './arena-room.ts';
import { ARENA_ZOOM } from './arena-zoom.ts';
import { keepContestantInView } from './follow-contestant.ts';
import { loadArenaArt } from './load-arena-art.ts';

interface StageOptions {
  readonly arena: OpenArena;
  readonly artSources: ArtSources;
  readonly imageUrl: string;
  readonly ownPlayerId: number;
}

export class ArenaStage {
  readonly arenaRoom: ArenaRoom;
  readonly roomCanvas: RoomCanvas;
  readonly #arena: OpenArena;
  readonly #art: RoomArt;
  readonly #scenery: ArenaScenery | undefined;
  readonly #types: ArenaTypes;

  constructor({ arena, artSources, imageUrl, ownPlayerId }: StageOptions) {
    const { plan } = arena;
    this.#arena = arena;
    this.#types = new ArenaTypes(plan);
    this.#art = new RoomArt(createArenaArtSources(artSources, this.#types));
    this.#scenery = createArenaScenery(plan.furniture, imageUrl);
    this.arenaRoom = new ArenaRoom({ ownPlayerId, types: this.#types });
    this.roomCanvas = new RoomCanvas(this.arenaRoom.room, this.#art, {
      isSeeThrough: true,
      zoom: ARENA_ZOOM,
      ...(this.#scenery && { onShift: this.#scenery.follow }),
    });
    this.arenaRoom.furnish(plan);
    keepContestantInView(this.roomCanvas, ownPlayerId);
  }

  get plan(): ArenaPlan {
    return this.#arena.plan;
  }

  attachTo(container: Element): void {
    this.roomCanvas.attachTo(container);
    if (this.#scenery) container.prepend(this.#scenery.element);
  }

  load(): Promise<unknown> {
    const { players } = this.#arena;
    return loadArenaArt(this.#art, { types: this.#types, players, scenery: this.#scenery?.element });
  }

  close(): void {
    this.roomCanvas.close();
    this.#scenery?.element.remove();
  }
}
