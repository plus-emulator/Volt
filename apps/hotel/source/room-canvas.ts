import { type Point, projectPosition, RoomScene, unprojectPoint } from '@volt/scene';
import { type Camera, RoomRenderer } from '@volt/webgl';
import type { Room, Tile } from '@volt/world';
import { DrawSchedule } from './draw-schedule.ts';
import type { RoomArt } from './room-art.ts';

const CLICK_TOLERANCE = 4;

interface RoomCommands {
  readonly walkTo: (tile: Tile) => void;
  readonly useFurniture: (furnitureId: number) => void;
}

export class RoomCanvas {
  readonly #canvas = document.createElement('canvas');
  readonly #room: Room;
  readonly #commands: RoomCommands;
  readonly #scene: RoomScene;
  readonly #renderer: RoomRenderer;
  readonly #schedule = new DrawSchedule((now) => this.#draw(now));
  #pan: Point = { x: 0, y: 0 };
  #cssPixelsPerPixel = 1;

  constructor(room: Room, art: RoomArt, commands: RoomCommands) {
    this.#room = room;
    this.#commands = commands;
    this.#scene = new RoomScene(room, art, this.#schedule.request);
    this.#renderer = new RoomRenderer(this.#canvas, art.findSheet);
    this.#listenToPointer();
    this.#canvas.addEventListener('webglcontextlost', (event) => event.preventDefault());
    this.#canvas.addEventListener('webglcontextrestored', () => {
      this.#renderer.restoreGraphics();
      this.#schedule.request();
    });
  }

  attachTo(container: Element): void {
    container.prepend(this.#canvas);
    new ResizeObserver(() => this.#fit(container)).observe(container);
  }

  findSpeakerPosition(roomIndex: number): number {
    const point = this.#scene.findAvatarPoint(roomIndex);
    return point ? (point.x + this.#placeCamera().x) * this.#cssPixelsPerPixel : this.#canvas.clientWidth / 2;
  }

  #listenToPointer(): void {
    this.#canvas.addEventListener('pointerdown', (event) => this.#startDrag(event));
    this.#canvas.addEventListener('pointermove', (event) => {
      if (event.buttons === 0) this.#scene.pointAt(this.#findWalkTile(this.#locatePointer(event)));
    });
    this.#canvas.addEventListener('pointerleave', () => this.#scene.pointAt(undefined));
    this.#canvas.addEventListener('dblclick', (event) => {
      const owner = this.#scene.findOwnerAt(this.#locatePointer(event));
      if (owner?.kind === 'floorFurniture') this.#commands.useFurniture(owner.id);
    });
  }

  #fit({ clientHeight, clientWidth }: Element): void {
    this.#cssPixelsPerPixel = Math.max(1, Math.round(devicePixelRatio)) / devicePixelRatio;
    this.#canvas.width = Math.ceil(clientWidth / this.#cssPixelsPerPixel);
    this.#canvas.height = Math.ceil(clientHeight / this.#cssPixelsPerPixel);
    this.#canvas.style.width = `${this.#canvas.width * this.#cssPixelsPerPixel}px`;
    this.#canvas.style.height = `${this.#canvas.height * this.#cssPixelsPerPixel}px`;
    this.#schedule.request();
  }

  #draw(now: number): number {
    this.#scene.update(now);
    this.#renderer.draw(this.#scene.layers, this.#placeCamera());
    return this.#scene.nextChangeAt;
  }

  #placeCamera(): Camera {
    const { length, width } = this.#room.floorPlan;
    const center = projectPosition({ x: width / 2, y: length / 2, z: 0 });
    return {
      x: Math.round(this.#canvas.width / 2 - center.x + this.#pan.x),
      y: Math.round(this.#canvas.height / 2 - center.y + this.#pan.y),
    };
  }

  #startDrag(start: PointerEvent): void {
    const startPan = this.#pan;
    const drag = new AbortController();
    const measure = (event: PointerEvent): Point => ({
      x: (event.clientX - start.clientX) / this.#cssPixelsPerPixel,
      y: (event.clientY - start.clientY) / this.#cssPixelsPerPixel,
    });
    const move = (event: PointerEvent): void => {
      const distance = measure(event);
      this.#pan = { x: startPan.x + distance.x, y: startPan.y + distance.y };
      this.#schedule.request();
    };
    const finish = (event: PointerEvent): void => {
      drag.abort();
      const { x, y } = measure(event);
      if (Math.hypot(x, y) < CLICK_TOLERANCE) this.#click(this.#locatePointer(event));
    };
    this.#canvas.setPointerCapture(start.pointerId);
    this.#canvas.addEventListener('pointermove', move, { signal: drag.signal });
    this.#canvas.addEventListener('pointerup', finish, { signal: drag.signal });
    this.#canvas.addEventListener('pointercancel', () => drag.abort(), { signal: drag.signal });
  }

  #click(point: Point): void {
    const tile = this.#findWalkTile(point);
    if (tile) this.#commands.walkTo(tile);
  }

  #locatePointer({ offsetX, offsetY }: MouseEvent): Point {
    const { x, y } = this.#placeCamera();
    return { x: offsetX / this.#cssPixelsPerPixel - x, y: offsetY / this.#cssPixelsPerPixel - y };
  }

  #findWalkTile(point: Point): Tile | undefined {
    const owner = this.#scene.findOwnerAt(point);
    if (owner?.kind === 'floorFurniture') return this.#scene.findSeatTile(owner.id, point);
    return owner ? undefined : this.#findFloorTile(point);
  }

  #findFloorTile(point: Point): Tile | undefined {
    const { floorPlan } = this.#room;
    for (let height = floorPlan.highestTile; height >= 0; height -= 1) {
      const tile = unprojectPoint(point, height);
      if (floorPlan.heightAt(tile.x, tile.y) === height) return tile;
    }
    return undefined;
  }
}
