import type { Room, RoomChange } from '@volt/world';
import { buildSurfaces, type RoomSurfaces } from './build-surfaces.ts';
import { isSameMarkedArea, type MarkedArea } from './marked-area.ts';
import { EMPTY_PATTERNS, type SurfacePatterns } from './surface-patterns.ts';

export interface SurfaceArtSource {
  readonly loadSurfacePatterns: () => Promise<SurfacePatterns>;
}

const SURFACE_CHANGES = new Set<RoomChange['kind']>(['surfaces', 'floorPlan', 'cleared']);

export class RoomShell {
  readonly #room: Room;
  readonly #onChange: () => void;
  #patterns = EMPTY_PATTERNS;
  #surfaces: RoomSurfaces | undefined;
  #markedArea: MarkedArea | undefined;

  constructor(room: Room, artSource: SurfaceArtSource, onChange: () => void) {
    this.#room = room;
    this.#onChange = onChange;
    void this.#loadPatterns(artSource);
  }

  get patterns(): SurfacePatterns {
    return this.#patterns;
  }

  get surfaces(): RoomSurfaces {
    this.#surfaces ??= buildSurfaces(this.#room, this.#patterns, this.#markedArea);
    return this.#surfaces;
  }

  get hasMarkedArea(): boolean {
    return this.#markedArea !== undefined;
  }

  follow({ kind }: RoomChange): void {
    if (SURFACE_CHANGES.has(kind)) this.#surfaces = undefined;
  }

  markArea(markedArea: MarkedArea | undefined): void {
    if (isSameMarkedArea(markedArea, this.#markedArea)) return;
    this.#markedArea = markedArea;
    this.#change();
  }

  #change(): void {
    this.#surfaces = undefined;
    this.#onChange();
  }

  async #loadPatterns({ loadSurfacePatterns }: SurfaceArtSource): Promise<void> {
    this.#patterns = await loadSurfacePatterns();
    this.#change();
  }
}
