import { type Point, projectPosition } from '@volt/scene';
import type { FurnitureReference, Position } from '@volt/world';
import type { RoomCanvas } from './room-canvas.ts';
import type { StageSpot } from './staged-player.ts';

interface ProductBounds {
  readonly left: number;
  readonly top: number;
  readonly right: number;
  readonly bottom: number;
  readonly isAvatar: boolean;
}

const ALLOWED_CUT = 1.25;
const SMALL_ZOOM = 0.5;
const MOST_DROP = 15;
const DROP_MARGIN = 10;
const TIGHT_DROP = 5;
const TILE_HALF_WIDTH = 32;
const TILE_HALF_HEIGHT = 16;
const AVATAR_HALF_WIDTH = 32;
const AVATAR_HEIGHT = 100;
const AVATAR_FOOT = 8;

const boundTile = (position: Position): ProductBounds => {
  const { x, y } = projectPosition(position);
  return {
    left: x - TILE_HALF_WIDTH,
    right: x + TILE_HALF_WIDTH,
    top: y - TILE_HALF_HEIGHT,
    bottom: y + TILE_HALF_HEIGHT,
    isAvatar: false,
  };
};

const boundFurniture = (base: Point, top: Point): ProductBounds => ({
  left: Math.min(base.x - TILE_HALF_WIDTH, top.x - TILE_HALF_WIDTH),
  right: Math.max(base.x + TILE_HALF_WIDTH, top.x + TILE_HALF_WIDTH),
  top: top.y,
  bottom: base.y + TILE_HALF_HEIGHT,
  isAvatar: false,
});

const boundAvatar = ({ x, y }: Point): ProductBounds => ({
  left: x - AVATAR_HALF_WIDTH,
  right: x + AVATAR_HALF_WIDTH,
  top: y - AVATAR_HEIGHT,
  bottom: y + AVATAR_FOOT,
  isAvatar: true,
});

const findDrop = (spare: number, isAvatar: boolean): number => {
  if (spare > DROP_MARGIN) return Math.min(MOST_DROP, spare - DROP_MARGIN);
  return isAvatar ? -(TIGHT_DROP - Math.min(0, spare / 2)) : TIGHT_DROP - Math.max(0, spare / 2);
};

const frameProduct = (canvas: RoomCanvas, roomCenter: Point, bounds: ProductBounds): void => {
  const width = bounds.right - bounds.left;
  const height = bounds.bottom - bounds.top;
  canvas.zoomTo(1);
  const isTooLarge = width > canvas.element.width * ALLOWED_CUT || height > canvas.element.height * ALLOWED_CUT;
  if (isTooLarge) canvas.zoomTo(SMALL_ZOOM);
  const pixelSize = canvas.pixelSize();
  const shownHeight = canvas.element.clientHeight / pixelSize;
  const spare = ((shownHeight - height) / 2) * pixelSize;
  const drop = findDrop(spare, bounds.isAvatar) / pixelSize;
  canvas.panFrom(
    {
      x: roomCenter.x - (bounds.left + bounds.right) / 2,
      y: roomCenter.y - (bounds.top + bounds.bottom) / 2 + drop,
    },
    { x: 0, y: 0 },
  );
};

const measureCanvas = ({ element, zoom }: RoomCanvas): string => `${element.width * zoom}x${element.height * zoom}`;

export class ProductFraming {
  readonly #spot: StageSpot;
  readonly #canvas: RoomCanvas;
  #framed: { readonly bounds: ProductBounds; readonly size: string } | undefined;

  constructor(spot: StageSpot, canvas: RoomCanvas) {
    this.#spot = spot;
    this.#canvas = canvas;
  }

  reset(): void {
    this.#framed = undefined;
  }

  frameShown(): void {
    if (this.#framed?.size !== measureCanvas(this.#canvas)) this.#frame(this.#framed?.bounds ?? this.#findBounds());
  }

  frameTile(position: Position): void {
    if (!this.#framed) this.#frame(boundTile(position));
  }

  #frame(bounds: ProductBounds | undefined): void {
    if (!bounds) return;
    const { length, width } = this.#spot.room.floorPlan;
    frameProduct(this.#canvas, projectPosition({ x: width / 2, y: length / 2, z: 0 }), bounds);
    this.#framed = { bounds, size: measureCanvas(this.#canvas) };
  }

  #findBounds(): ProductBounds | undefined {
    const { scene } = this.#canvas;
    const { position, room, roomIndex } = this.#spot;
    if (scene.findAvatarPoint(roomIndex)) return boundAvatar(projectPosition(position));
    const kind = room.floorFurniture.has(roomIndex) ? 'floor' : 'wall';
    const reference: FurnitureReference = { id: roomIndex, kind };
    const base = scene.findFurniturePoint(reference);
    const top = scene.findFurnitureTop(reference);
    return base && top && boundFurniture(base, top);
  }
}
