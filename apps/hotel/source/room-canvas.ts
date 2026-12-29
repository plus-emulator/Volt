import { type Point, projectPosition, RoomScene } from '@volt/scene';
import { type Camera, RoomRenderer } from '@volt/webgl';
import type { Position, Room } from '@volt/world';
import { DrawSchedule } from './draw-schedule.ts';
import type { RoomArt } from './room-art.ts';

export class RoomCanvas {
  readonly element = document.createElement('canvas');
  readonly scene: RoomScene;
  readonly #room: Room;
  readonly #renderer: RoomRenderer;
  readonly #onCameraMove: (cameraShift: Point) => void;
  readonly #fitter = new ResizeObserver(() => this.#fit());
  readonly #schedule = new DrawSchedule((now) => this.#draw(now));
  #pan: Point = { x: 0, y: 0 };
  #cssPixelsPerPixel = 1;

  constructor(room: Room, art: RoomArt, onCameraMove: (cameraShift: Point) => void) {
    this.element.className = 'roomCanvas';
    this.#room = room;
    this.#onCameraMove = onCameraMove;
    this.scene = new RoomScene(room, art, this.#schedule.request);
    this.#renderer = new RoomRenderer(this.element);
    room.subscribe(({ kind }) => {
      if (kind === 'cleared') this.#leaveRoom(art);
    });
    this.element.addEventListener('webglcontextlost', (event) => event.preventDefault());
    this.element.addEventListener('webglcontextrestored', () => {
      this.#renderer.restoreGraphics();
      this.#schedule.request();
    });
  }

  get pan(): Point {
    return this.#pan;
  }

  attachTo(container: Element): void {
    container.prepend(this.element);
    this.#fitter.observe(container);
  }

  close(): void {
    this.#fitter.disconnect();
    this.#schedule.stop();
    this.#renderer.release();
    this.element.remove();
  }

  panFrom(start: Point, cssDistance: Point): void {
    this.#pan = {
      x: start.x + cssDistance.x / this.#cssPixelsPerPixel,
      y: start.y + cssDistance.y / this.#cssPixelsPerPixel,
    };
    this.#schedule.request();
  }

  locatePointer({ offsetX, offsetY }: MouseEvent): Point {
    const { x, y } = this.#placeCamera();
    return { x: offsetX / this.#cssPixelsPerPixel - x, y: offsetY / this.#cssPixelsPerPixel - y };
  }

  locateSpeaker(roomIndex: number): number {
    return (this.scene.findAvatarPoint(roomIndex)?.x ?? 0) * this.#cssPixelsPerPixel;
  }

  locatePosition(position: Position): Point {
    const { x, y } = projectPosition(position);
    return { x: x * this.#cssPixelsPerPixel, y: y * this.#cssPixelsPerPixel };
  }

  #leaveRoom(art: RoomArt): void {
    this.#pan = { x: 0, y: 0 };
    this.#renderer.forgetFrames();
    art.leaveRoom();
  }

  #fit(): void {
    const { clientHeight = 0, clientWidth = 0 } = this.element.parentElement ?? {};
    this.#cssPixelsPerPixel = Math.max(1, Math.round(devicePixelRatio)) / devicePixelRatio;
    this.#renderer.resize(
      Math.ceil(clientWidth / this.#cssPixelsPerPixel),
      Math.ceil(clientHeight / this.#cssPixelsPerPixel),
    );
    this.element.style.width = `${this.element.width * this.#cssPixelsPerPixel}px`;
    this.element.style.height = `${this.element.height * this.#cssPixelsPerPixel}px`;
    this.#schedule.request();
  }

  #draw(now: number): number {
    this.scene.update(now);
    const camera = this.#placeCamera();
    this.#renderer.draw(this.scene, camera);
    this.#onCameraMove({ x: camera.x * this.#cssPixelsPerPixel, y: camera.y * this.#cssPixelsPerPixel });
    return this.scene.nextChangeAt;
  }

  #placeCamera(): Camera {
    const { length, width } = this.#room.floorPlan;
    const center = projectPosition({ x: width / 2, y: length / 2, z: 0 });
    return {
      x: Math.round(this.element.width / 2 - center.x + this.#pan.x),
      y: Math.round(this.element.height / 2 - center.y + this.#pan.y),
    };
  }
}
