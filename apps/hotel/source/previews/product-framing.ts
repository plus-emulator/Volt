import { type Bounds, joinBounds, measureBounds, type Point, projectPosition } from '@volt/scene';
import type { Position } from '@volt/world';
import type { RoomCanvas } from '../room-view/room-canvas.ts';
import type { StageSpot } from './staged-player.ts';

const ALLOWED_CUT = 1.25;
const SMALL_ZOOM = 0.5;
const MOST_DROP = 15;
const DROP_MARGIN = 10;
const TIGHT_DROP = 5;
const RAISE = 15;
const GLIDE_STEP = 10;
const TILE_HALF_WIDTH = 32;
const TILE_HALF_HEIGHT = 16;
const AVATAR_HALF_WIDTH = 32;
const AVATAR_HEIGHT = 100;
const AVATAR_FOOT = 8;
const CAN_GLIDE = !matchMedia('(prefers-reduced-motion: reduce)').matches;

const boundTile = (position: Position): Bounds => {
  const { x, y } = projectPosition(position);
  return {
    left: x - TILE_HALF_WIDTH,
    right: x + TILE_HALF_WIDTH,
    top: y - TILE_HALF_HEIGHT,
    bottom: y + TILE_HALF_HEIGHT,
  };
};

const boundAvatar = ({ x, y }: Point): Bounds => ({
  left: x - AVATAR_HALF_WIDTH,
  right: x + AVATAR_HALF_WIDTH,
  top: y - AVATAR_HEIGHT,
  bottom: y + AVATAR_FOOT,
});

const findDrop = (spare: number, isAvatar: boolean): number => {
  if (spare > DROP_MARGIN) return Math.min(MOST_DROP, spare - DROP_MARGIN);
  return isAvatar ? -(TIGHT_DROP - Math.min(0, spare / 2)) : TIGHT_DROP - Math.max(0, spare / 2);
};

const measureCanvas = ({ element, zoom }: RoomCanvas): string => `${element.width * zoom}x${element.height * zoom}`;

const isOutgrown = (framedSize: number, joinedSize: number, canvasSize: number): boolean =>
  joinedSize > framedSize && joinedSize - framedSize > (canvasSize - framedSize) / 2;

const hasOutgrown = ({ element }: RoomCanvas, framed: Bounds, joined: Bounds): boolean =>
  isOutgrown(framed.right - framed.left, joined.right - joined.left, element.width) ||
  isOutgrown(framed.bottom - framed.top, joined.bottom - joined.top, element.height);

export class ProductFraming {
  readonly #spot: StageSpot;
  readonly #canvas: RoomCanvas;
  #framed: { readonly bounds: Bounds; readonly size: string } | undefined;
  #goal: Point | undefined;
  #raise = 0;

  constructor(spot: StageSpot, canvas: RoomCanvas) {
    this.#spot = spot;
    this.#canvas = canvas;
  }

  reset(isRaised = false): void {
    this.#framed = undefined;
    this.#raise = isRaised ? RAISE : 0;
  }

  frameShown(): void {
    const bounds = this.#findBounds();
    if (this.#framed?.size !== measureCanvas(this.#canvas)) this.#frame(this.#framed?.bounds ?? bounds);
    else if (bounds) this.#widen(this.#framed.bounds, joinBounds(this.#framed.bounds, bounds));
    this.#glide();
  }

  frameTile(position: Position): void {
    if (!this.#goal) this.#frame(boundTile(position));
  }

  #widen(framed: Bounds, joined: Bounds): void {
    if (hasOutgrown(this.#canvas, framed, joined)) this.#frame(joined);
  }

  #glide(): void {
    const goal = this.#goal;
    if (!goal) return;
    const { pan } = this.#canvas;
    const step = GLIDE_STEP / this.#canvas.pixelSize();
    const distance = Math.hypot(goal.x - pan.x, goal.y - pan.y);
    if (distance === 0) return;
    const share = CAN_GLIDE ? Math.min(1, step / distance) : 1;
    const next = share === 1 ? goal : { x: pan.x + (goal.x - pan.x) * share, y: pan.y + (goal.y - pan.y) * share };
    this.#canvas.panFrom(next, { x: 0, y: 0 });
  }

  #frame(bounds: Bounds | undefined): void {
    if (!bounds) return;
    const canvas = this.#canvas;
    const width = bounds.right - bounds.left;
    const height = bounds.bottom - bounds.top;
    canvas.zoomTo(1);
    const isTooLarge = width > canvas.element.width * ALLOWED_CUT || height > canvas.element.height * ALLOWED_CUT;
    if (isTooLarge) canvas.zoomTo(SMALL_ZOOM);
    const isFirst = !this.#goal;
    this.#goal = this.#findGoal(bounds);
    this.#framed = { bounds, size: measureCanvas(canvas) };
    if (isFirst) canvas.panFrom(this.#goal, { x: 0, y: 0 });
  }

  #findGoal({ bottom, left, right, top }: Bounds): Point {
    const { room, roomIndex } = this.#spot;
    const { length, width } = room.floorPlan;
    const roomCenter = projectPosition({ x: width / 2, y: length / 2, z: 0 });
    const pixelSize = this.#canvas.pixelSize();
    const spare = (this.#canvas.element.clientHeight - (bottom - top) * pixelSize) / 2;
    const drop = findDrop(spare, room.avatars.has(roomIndex)) - this.#raise;
    return {
      x: roomCenter.x - (left + right) / 2,
      y: roomCenter.y - (top + bottom) / 2 + drop / pixelSize,
    };
  }

  #findBounds(): Bounds | undefined {
    const { scene } = this.#canvas;
    const { position, room, roomIndex } = this.#spot;
    if (scene.avatars.findPoint(roomIndex)) return boundAvatar(projectPosition(position));
    const kind = room.floorFurniture.has(roomIndex) ? 'floor' : 'wall';
    return measureBounds(scene.furnitureFinder.findSprites({ id: roomIndex, kind }));
  }
}
