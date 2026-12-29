import type { FurnitureArt, FurniturePurpose, RoomScene, TouchedFurniture } from '@volt/scene';
import type { HotelSession } from '@volt/session';
import type { FurnitureContents, FurnitureReference, Player, Room } from '@volt/world';
import type { FurnitureUses } from './furniture-uses.ts';
import { SCORE_STEPS } from './score-steps.ts';

export interface UserOptions {
  readonly room: Room;
  readonly player: Player;
  readonly contents: FurnitureContents;
  readonly session: HotelSession;
  readonly scene: RoomScene;
  readonly followLink: (link: string) => void;
}

const OWNER_PURPOSES: ReadonlySet<FurniturePurpose> = new Set(['credits', 'oneTimeUse', 'petTreatment', 'seed']);
const BUILDER_PURPOSES: ReadonlySet<FurniturePurpose> = new Set([
  'areaHider',
  'backdrop',
  'figureGate',
  'recolorable',
  'stackHeight',
]);

export class FurnitureUser {
  readonly #options: UserOptions;
  #uses: Promise<FurnitureUses> | undefined;

  constructor(options: UserOptions) {
    this.#options = options;
  }

  canUse(furniture: TouchedFurniture): boolean {
    const art = this.#options.scene.findFurnitureArt(furniture);
    return art !== undefined && (art.purpose !== undefined || art.animations.size > 1);
  }

  hasPurposeForPlayer({ id, kind }: FurnitureReference): boolean {
    const purpose = this.#options.scene.findFurnitureArt({ id, kind })?.purpose;
    if (!purpose) return false;
    if (OWNER_PURPOSES.has(purpose)) return this.#isOwn(id);
    return this.#options.room.canBuild || !BUILDER_PURPOSES.has(purpose);
  }

  use(furniture: TouchedFurniture): void {
    const { scene, session } = this.#options;
    const art = scene.findFurnitureArt(furniture);
    if (!art?.purpose) session.furniture.use(furniture);
    else if (this.hasPurposeForPlayer(furniture)) void this.#usePurpose(furniture, art, art.purpose);
  }

  press(furniture: TouchedFurniture): void {
    const { scene, session } = this.#options;
    const step = SCORE_STEPS[furniture.layerTag];
    if (step && scene.findFurnitureArt(furniture)?.purpose === 'scoreboard') session.furniture.use(furniture, step);
  }

  readonly consume = (id: number): void => {
    const { scene, session } = this.#options;
    const box = { kind: 'floor', id } as const;
    if (scene.findFurnitureArt(box)?.isGarmentBox) session.contents.unpackGarment(id);
    else session.furniture.use(box);
  };

  async #usePurpose(furniture: TouchedFurniture, art: FurnitureArt, purpose: FurniturePurpose): Promise<void> {
    this.#uses ??= this.#loadUses();
    (await this.#uses).use(furniture, art, purpose);
  }

  async #loadUses(): Promise<FurnitureUses> {
    const { FurnitureUses } = await import('./furniture-uses.ts');
    return new FurnitureUses(this.#options);
  }

  #isOwn(id: number): boolean {
    const { player, room } = this.#options;
    return room.floorFurniture.get(id)?.ownerId === player.details?.id;
  }
}
