import type { RoomView } from '@volt/interface';
import { type Point, projectPosition, RoomScene } from '@volt/scene';
import { type Camera, RoomRenderer } from '@volt/webgl';
import { type Avatar, findPlayerAvatar, type Position, type Room, type Viewpoint } from '@volt/world';
import { DrawSchedule } from './draw-schedule.ts';
import { findHeadHeight } from './find-head-height.ts';
import { locateViewpoint } from './locate-viewpoint.ts';
import type { RoomArt } from './room-art.ts';

const EDGE_SHARE = 0.25;
const NO_PLAYER = 0;

const findExcess = (place: number, size: number): number =>
  place - Math.min(Math.max(place, size * EDGE_SHARE), size * (1 - EDGE_SHARE));

interface CanvasOptions {
  readonly onCameraMove?: (cameraShift: Point) => void;
  readonly zoom?: number;
  readonly isSeeThrough?: boolean;
}

export class RoomCanvas {
  readonly element = document.createElement('canvas');
  readonly scene: RoomScene;
  readonly #room: Room;
  readonly #renderer: RoomRenderer;
  readonly #onCameraMove: CanvasOptions['onCameraMove'];
  readonly #zoom: number | undefined;
  readonly #fitter = new ResizeObserver(() => this.#fit());
  readonly #schedule = new DrawSchedule((now) => this.#draw(now));
  readonly #followers = new Set<() => void>();
  #pan: Point = { x: 0, y: 0 };
  #findKeptPlayer = (): number => NO_PLAYER;
  #keptPoint: Point | undefined;
  #cssPixelsPerPixel = 1;

  constructor(room: Room, art: RoomArt, { isSeeThrough = false, onCameraMove, zoom }: CanvasOptions = {}) {
    this.element.className = 'roomCanvas';
    this.#room = room;
    this.#onCameraMove = onCameraMove;
    this.#zoom = zoom;
    this.scene = new RoomScene(room, art, this.#schedule.request);
    this.#renderer = new RoomRenderer(this.element, isSeeThrough);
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

  readonly pixelSize = (): number => this.#cssPixelsPerPixel;

  readonly locateViewpoint = (frame: Element): Viewpoint => {
    const { left, top } = this.element.getBoundingClientRect();
    const corner = frame.getBoundingClientRect();
    return locateViewpoint({
      canvas: this.element,
      camera: this.#placeCamera(),
      frame: {
        x: Math.round((corner.left - left) / this.#cssPixelsPerPixel),
        y: Math.round((corner.top - top) / this.#cssPixelsPerPixel),
      },
    });
  };

  keepInView(findPlayer: () => number): void {
    this.#findKeptPlayer = findPlayer;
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

  readonly followAvatar: RoomView['followAvatar'] = (avatar, onMove) => {
    let shownHead: Point | undefined;
    const follow = (): void => {
      const head = this.#locateHead(avatar);
      if (head?.x !== shownHead?.x || head?.y !== shownHead?.y) onMove(head);
      shownHead = head;
    };
    this.#followers.add(follow);
    follow();
    return () => this.#followers.delete(follow);
  };

  #findPlayerPoint(playerId: number): Point | undefined {
    const avatar = findPlayerAvatar(this.#room.avatars, playerId);
    return avatar && this.scene.findAvatarPoint(avatar.roomIndex);
  }

  #followKeptPlayer(): void {
    const point = this.#findPlayerPoint(this.#findKeptPlayer());
    const hasMoved = point?.x !== this.#keptPoint?.x || point?.y !== this.#keptPoint?.y;
    this.#keptPoint = point;
    if (!point || !hasMoved) return;
    const camera = this.#placeCamera();
    this.#pan = {
      x: this.#pan.x - findExcess(point.x + camera.x, this.element.width),
      y: this.#pan.y - findExcess(point.y + camera.y, this.element.height),
    };
  }

  #locateHead({ accountId, kind }: Pick<Avatar, 'accountId' | 'kind'>): Point | undefined {
    const avatar = this.#room.avatars.values().find((other) => other.kind === kind && other.accountId === accountId);
    const point = avatar && this.scene.findAvatarPoint(avatar.roomIndex);
    if (!point) return undefined;
    const camera = this.#placeCamera();
    return {
      x: (point.x + camera.x) * this.#cssPixelsPerPixel,
      y: (point.y + camera.y - findHeadHeight(avatar)) * this.#cssPixelsPerPixel,
    };
  }

  #leaveRoom(art: RoomArt): void {
    this.#pan = { x: 0, y: 0 };
    this.#renderer.forgetFrames();
    art.leaveRoom();
  }

  #fit(): void {
    const { clientHeight = 0, clientWidth = 0 } = this.element.parentElement ?? {};
    this.#cssPixelsPerPixel = this.#zoom ?? Math.max(1, Math.round(devicePixelRatio)) / devicePixelRatio;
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
    this.#followKeptPlayer();
    const camera = this.#placeCamera();
    this.#renderer.draw(this.scene, camera);
    this.#onCameraMove?.({ x: camera.x * this.#cssPixelsPerPixel, y: camera.y * this.#cssPixelsPerPixel });
    for (const follow of this.#followers) follow();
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
