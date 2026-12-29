import type { ArenaPlan, OpenArena } from '@volt/world';
import { type ArtSources, RoomArt } from '../room-art.ts';
import { RoomCanvas } from '../room-canvas.ts';
import { ArenaTypes, createArenaArtSources } from './arena-art.ts';
import { type ArenaBackdrop, createArenaBackdrop } from './arena-backdrop.ts';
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
  readonly #backdrop: ArenaBackdrop | undefined;
  readonly #types: ArenaTypes;

  constructor({ arena, artSources, imageUrl, ownPlayerId }: StageOptions) {
    const { plan } = arena;
    this.#arena = arena;
    this.#types = new ArenaTypes(plan);
    this.#art = new RoomArt(createArenaArtSources(artSources, this.#types));
    this.#backdrop = createArenaBackdrop(plan.furniture, imageUrl);
    this.arenaRoom = new ArenaRoom({ ownPlayerId, types: this.#types });
    this.roomCanvas = new RoomCanvas(this.arenaRoom.room, this.#art, {
      isSeeThrough: true,
      zoom: ARENA_ZOOM,
      ...(this.#backdrop && { onCameraMove: this.#backdrop.follow }),
    });
    this.arenaRoom.furnish(plan);
    keepContestantInView(this.roomCanvas, ownPlayerId);
  }

  get plan(): ArenaPlan {
    return this.#arena.plan;
  }

  attachTo(container: Element): void {
    this.roomCanvas.attachTo(container);
    if (this.#backdrop) container.prepend(this.#backdrop.element);
  }

  load(): Promise<unknown> {
    const { players } = this.#arena;
    return loadArenaArt(this.#art, { types: this.#types, players, backdrop: this.#backdrop?.element });
  }

  close(): void {
    this.roomCanvas.close();
    this.#backdrop?.element.remove();
  }
}
