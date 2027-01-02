import type { ProductPreview, ProductSetting, ProductTurns, StagedProduct, TurnStep } from '@volt/interface';
import { FloorPlan, Room, type RoomAppearance } from '@volt/world';
import { ProductFraming } from './product-framing.ts';
import { ProductStates } from './product-states.ts';
import { type ArtSources, RoomArt } from '../room-view/room-art.ts';
import { RoomCanvas } from '../room-view/room-canvas.ts';
import {
  type Decoration,
  DECORATED_APPEARANCE,
  findDecoration,
  findWindow,
  hangOnWall,
  NEUTRAL_APPEARANCE,
  placeOnFloor,
  placePet,
  SHOWN_ID,
  STAGE_CENTER,
} from './staged-placements.ts';
import { StagedPlayer } from './staged-player.ts';
import { turnProduct } from './turn-product.ts';

const WALL_STEPS_PER_TILE = 32;
const ROOM_SIZE = 7;
const FLOOR_PLAN = new FloorPlan(Array.from({ length: ROOM_SIZE }, () => '0'.repeat(ROOM_SIZE)).join('\n'), 0);

interface PreviewOptions {
  readonly artSources: ArtSources;
  readonly findFigure: () => string;
  readonly findRoomAppearance: () => RoomAppearance | undefined;
  readonly loadDressedFigure: (typeId: number) => Promise<string | undefined>;
  readonly onTurnsChange: (turns: ProductTurns) => void;
}

type PreviewPlace = 'shop' | 'inventory';

const lastLooks: Record<PreviewPlace, Partial<RoomAppearance>> = {
  shop: NEUTRAL_APPEARANCE,
  inventory: NEUTRAL_APPEARANCE,
};

class ProductRoom implements ProductPreview {
  readonly #options: PreviewOptions;
  readonly #room = new Room();
  readonly #canvas: RoomCanvas;
  readonly #framing: ProductFraming;
  readonly #states: ProductStates;
  readonly #player: StagedPlayer;
  #place: PreviewPlace = 'shop';
  #shownProduct: StagedProduct | undefined;
  #turns: ProductTurns = 'none';

  constructor(container: Element, options: PreviewOptions) {
    this.#options = options;
    this.#canvas = new RoomCanvas(this.#room, new RoomArt(options.artSources), {
      isSeeThrough: true,
      onShift: () => this.#followDrawing(),
    });
    const spot = { room: this.#room, position: STAGE_CENTER, roomIndex: SHOWN_ID };
    this.#framing = new ProductFraming(spot, this.#canvas);
    this.#player = new StagedPlayer(spot);
    this.#states = new ProductStates(this.#room, this.#canvas, SHOWN_ID);
    this.#canvas.attachTo(container);
    this.#canvas.element.addEventListener('click', this.#states.advanceByHand);
  }

  readonly show = async (product: StagedProduct, setting: ProductSetting): Promise<boolean> => {
    this.#shownProduct = product;
    this.#place = setting.isWithoutWalls ? 'inventory' : 'shop';
    if (product.kind !== 'floor' && product.kind !== 'effect') this.#player.leave();
    if (product.kind === 'floor') await this.#showFloorProduct(product, setting);
    else if (product.kind === 'effect') this.#dressPlayer(this.#options.findFigure(), product.typeId);
    else if (product.kind === 'pet') this.#showPet(product);
    else await this.#showWallProduct(product);
    return this.#player.isShown;
  };

  readonly turn = (step: TurnStep): void => {
    if (this.#player.isShown) this.#player.turn(step);
    else {
      if (this.#room.wallFurniture.has(SHOWN_ID)) this.#framing.reset();
      turnProduct(this.#room, this.#canvas.scene, step);
    }
  };

  readonly changePose = (): void => this.#player.changePose();

  readonly close = (): void => {
    this.#states.stop();
    this.#canvas.close();
  };

  #followDrawing(): void {
    this.#framing.frameShown();
    this.#states.followDrawing();
    if (this.#room.floorFurniture.has(SHOWN_ID)) this.#announceTurns(this.#canTurnFurniture() ? 'possible' : 'blocked');
  }

  #canTurnFurniture(): boolean {
    const art = this.#canvas.scene.findFurnitureArt({ kind: 'floor', id: SHOWN_ID });
    return art !== undefined && art.rotations.length > 1;
  }

  #announceTurns(turns: ProductTurns): void {
    if (turns === this.#turns) return;
    this.#turns = turns;
    this.#options.onTurnsChange(turns);
  }

  #clearStage(isWithoutWalls = false): void {
    const { pan } = this.#canvas;
    this.#room.clear();
    this.#canvas.panFrom(pan, { x: 0, y: 0 });
    this.#room.buildFloor(FLOOR_PLAN, WALL_STEPS_PER_TILE);
    this.#room.decorate({ ...lastLooks[this.#place], hasHiddenWalls: isWithoutWalls });
    this.#states.restart();
  }

  #dressPlayer(figure: string, effectNumber: number): void {
    if (!this.#player.isShown) this.#framing.reset();
    this.#clearStage();
    this.#player.wear(figure, effectNumber);
    this.#room.perform({ kind: 'gesture', roomIndex: SHOWN_ID, gesture: 'smile' });
    this.#announceTurns('possible');
  }

  #showPet(product: StagedProduct): void {
    this.#framing.reset();
    this.#clearStage();
    this.#room.addAvatar(placePet(product));
    this.#announceTurns('none');
  }

  async #loadDressedFigure(typeId: number): Promise<string | undefined> {
    try {
      return await this.#options.loadDressedFigure(typeId);
    } catch {
      return undefined;
    }
  }

  async #showFloorProduct(product: StagedProduct, setting: ProductSetting): Promise<void> {
    const dressedFigure = setting.isWithoutWalls ? undefined : await this.#loadDressedFigure(product.typeId);
    if (this.#shownProduct !== product) return;
    if (dressedFigure) {
      this.#dressPlayer(dressedFigure, 0);
      return;
    }
    this.#player.leave();
    this.#framing.reset(setting.isRaised);
    this.#clearStage(setting.isWithoutWalls);
    this.#room.placeFloorFurniture(placeOnFloor(product, setting.groupLook));
  }

  async #showWallProduct(product: StagedProduct): Promise<void> {
    const names = await this.#options.artSources.names;
    if (this.#shownProduct !== product) return;
    const decoration = findDecoration(names, product.typeId);
    if (decoration) {
      this.#decorate(decoration, product.variant);
      if (decoration === 'landscape') this.#hang(findWindow(names), '');
      this.#announceTurns('none');
      return;
    }
    this.#clearStage();
    this.#hang(product.typeId, product.variant);
    this.#announceTurns('possible');
  }

  #decorate(decoration: Decoration, variant: string): void {
    const { floor, landscape, wallpaper } = this.#options.findRoomAppearance() ?? DECORATED_APPEARANCE;
    lastLooks[this.#place] = { floor, landscape, wallpaper, [decoration]: variant };
    this.#clearStage();
    this.#framing.frameTile(STAGE_CENTER);
  }

  #hang(typeId: number | undefined, state: string): void {
    if (typeId === undefined) return;
    this.#framing.reset();
    this.#room.placeWallFurniture(hangOnWall(typeId, state));
  }
}

export const openProductPreview = (container: Element, options: PreviewOptions): ProductPreview =>
  new ProductRoom(container, options);
