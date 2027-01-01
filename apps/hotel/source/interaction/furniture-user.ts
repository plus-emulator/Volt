import type { Contributions, FurnitureMenuName, PanelName } from '@volt/interface';
import type { FurnitureArt, FurniturePurpose, RoomScene, TouchedFurniture } from '@volt/scene';
import type { HotelSession } from '@volt/session';
import { type FurnitureReference, type Player, readEngraving, type Room } from '@volt/world';
import type { FurniturePanel } from './furniture-panel.ts';
import { keepLoaded } from '../hotel-files/keep-loaded.ts';
import { SCORE_STEPS } from './score-steps.ts';

export interface UserOptions {
  readonly room: Room;
  readonly player: Player;
  readonly furniturePanel: FurniturePanel;
  readonly session: HotelSession;
  readonly scene: RoomScene;
  readonly contributions: Contributions;
  readonly followLink: (link: string) => void;
  readonly openPanel: (name: PanelName, section?: string) => void;
}

const OWNER_PURPOSES: ReadonlySet<FurniturePurpose> = new Set([
  'credits',
  'mysteryTrophy',
  'oneTimeUse',
  'petTreatment',
  'seed',
]);
const BUILDER_PURPOSES: ReadonlySet<FurniturePurpose> = new Set([
  'areaHider',
  'backdrop',
  'figureGate',
  'musicPlayer',
  'recolorable',
  'stackHeight',
]);

const MENUS_BY_PURPOSE: Readonly<Partial<Record<FurniturePurpose, FurnitureMenuName>>> = {
  friendLock: 'friendLock',
  mysteryBox: 'mysteryBox',
  randomTeleport: 'randomTeleport',
  seed: 'seed',
  skullLock: 'friendLock',
  wantedPoster: 'friendLock',
};

export class FurnitureUser {
  readonly #options: UserOptions;
  readonly #loadUses = keepLoaded(async () => {
    const { FurnitureUses } = await import('./furniture-uses.ts');
    return new FurnitureUses(this.#options, this.switch);
  });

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

  readonly findMenu = (furniture: FurnitureReference): FurnitureMenuName | undefined => {
    const art = this.#options.scene.findFurnitureArt(furniture);
    if (!art?.purpose || !this.hasPurposeForPlayer(furniture)) return undefined;
    const menu = art.isGarmentBox ? 'garment' : MENUS_BY_PURPOSE[art.purpose];
    return menu === 'friendLock' && this.#isEngraved(furniture.id) ? undefined : menu;
  };

  readonly switch = (furniture: FurnitureReference, parameter?: number): void => {
    const { room, session } = this.#options;
    if (!room.isPlayTest || room.findFurniture(furniture)?.usableBy === 'everyone') {
      session.furniture.use(furniture, parameter);
    }
  };

  use(furniture: TouchedFurniture): void {
    const art = this.#options.scene.findFurnitureArt(furniture);
    if (!art?.purpose) this.switch(furniture);
    else if (this.hasPurposeForPlayer(furniture)) void this.#usePurpose(furniture, art, art.purpose);
  }

  press(furniture: TouchedFurniture): void {
    const { room, scene, session } = this.#options;
    const purpose = scene.findFurnitureArt(furniture)?.purpose;
    const step = SCORE_STEPS[furniture.layerTag];
    if (step && purpose === 'scoreboard') this.switch(furniture, step);
    const groupId = room.floorFurniture.get(furniture.id)?.groupLook?.id;
    if (groupId && purpose === 'groupFurniture') {
      session.panelCommands.contents.openGroupFurniture(furniture.id, groupId);
    }
  }

  readonly consume = (id: number): void => {
    const { scene, session } = this.#options;
    const box = { kind: 'floor', id } as const;
    if (scene.findFurnitureArt(box)?.isGarmentBox) session.panelCommands.contents.unpackGarment(id);
    else session.furniture.use(box);
  };

  async #usePurpose(furniture: TouchedFurniture, art: FurnitureArt, purpose: FurniturePurpose): Promise<void> {
    this.#options.session.loadPanelCommands();
    (await this.#loadUses()).use(furniture, art, purpose);
  }

  #isEngraved(id: number): boolean {
    const lock = this.#options.room.floorFurniture.get(id);
    return lock !== undefined && readEngraving(lock) !== undefined;
  }

  #isOwn(id: number): boolean {
    const { player, room } = this.#options;
    return room.floorFurniture.get(id)?.ownerId === player.details?.id;
  }
}
