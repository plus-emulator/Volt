import { isHeldBack, type Point, projectPosition, RoomScene } from '@volt/scene';
import { RoomRenderer, type RoomShift } from '@volt/webgl';
import { findPlayerAvatar, type Room, type Viewpoint } from '@volt/world';
import { DrawSchedule } from './draw-schedule.ts';
import type { Director, Framing } from './framing.ts';
import { locateViewpoint } from './locate-viewpoint.ts';
import type { RoomArt } from './room-art.ts';
import { ScreenFollowers } from './screen-followers.ts';

const EDGE_SHARE = 0.25;
const FRAME_WORK_MILLISECONDS = 8;
const NO_PLAYER = 0;
const PLAIN_FRAMING: Pick<Framing, 'zoom' | 'sway'> = { zoom: 1, sway: { x: 0, y: 0 } };

const findExcess = (place: number, size: number): number =>
  place - Math.min(Math.max(place, size * EDGE_SHARE), size * (1 - EDGE_SHARE));

interface CanvasOptions {
  readonly onShift?: (roomShift: Point) => void;
  readonly zoom?: number;
  readonly isSeeThrough?: boolean;
}

export class RoomCanvas {
  readonly element = document.createElement('canvas');
  readonly scene: RoomScene;
  readonly followers: ScreenFollowers;
  readonly #room: Room;
  readonly #renderer: RoomRenderer;
  readonly #onShift: CanvasOptions['onShift'];
  readonly #fixedPixelSize: number | undefined;
  readonly #fitter = new ResizeObserver(() => this.#keepCorner());
  readonly #schedule = new DrawSchedule((now) => (this.#hasSize() ? this.#draw(now) : Number.POSITIVE_INFINITY));
  #pan: Point = { x: 0, y: 0 };
  #findKeptPlayer = (): number => NO_PLAYER;
  #keptPoint: Point | undefined;
  #cssPixelsPerPixel = 1;
  #zoom = 1;
  #director: Director | undefined;
  #framing = PLAIN_FRAMING;

  constructor(room: Room, art: RoomArt, { isSeeThrough = false, onShift, zoom }: CanvasOptions = {}) {
    this.element.className = 'roomCanvas';
    this.#room = room;
    this.#onShift = onShift;
    this.#fixedPixelSize = zoom;
    this.scene = new RoomScene(room, art, this.#schedule.request);
    this.followers = new ScreenFollowers({
      room,
      scene: this.scene,
      locateOnScreen: (point) => this.#locateOnScreen(point),
    });
    this.#renderer = new RoomRenderer(this.element, isSeeThrough);
    room.subscribe((change) => {
      if (change.kind === 'cleared') this.#leaveRoom(art);
      if (change.kind === 'furniture' && !room.findFurniture(change.furniture)) art.forgetPicture(change.furniture.id);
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

  readonly pixelSize = (): number => this.#cssPixelsPerPixel * this.#framing.zoom;

  readonly locateViewpoint = (frame: Element): Viewpoint => {
    const { left, top } = this.element.getBoundingClientRect();
    const corner = frame.getBoundingClientRect();
    const { zoom } = this.#framing;
    return locateViewpoint({
      canvas: { width: Math.floor(this.element.width / zoom), height: Math.floor(this.element.height / zoom) },
      roomShift: this.#findShift(),
      frame: {
        x: Math.round((corner.left - left) / this.pixelSize()),
        y: Math.round((corner.top - top) / this.pixelSize()),
      },
    });
  };

  readonly takePicture = (): Promise<Blob | null> => {
    this.#renderer.forgetPicture();
    this.#draw(performance.now(), Number.POSITIVE_INFINITY);
    return new Promise((resolve) => this.element.toBlob(resolve));
  };

  keepInView(findPlayer: () => number): void {
    this.#findKeptPlayer = findPlayer;
  }

  followDirector(director: Director): void {
    this.#director = director;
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

  get zoom(): number {
    return this.#zoom;
  }

  panFrom(start: Point, cssDistance: Point): void {
    this.#pan = {
      x: start.x + cssDistance.x / this.pixelSize(),
      y: start.y + cssDistance.y / this.pixelSize(),
    };
    this.#schedule.request();
  }

  zoomTo(zoom: number, kept?: Point): void {
    const { clientHeight, clientWidth } = this.element;
    const { x, y } = kept ?? { x: clientWidth / 2, y: clientHeight / 2 };
    const pixelSize = this.pixelSize();
    this.#zoom = zoom;
    this.#fit();
    const spread = 1 / this.pixelSize() - 1 / pixelSize;
    this.#pan = {
      x: this.#pan.x + (x - clientWidth / 2) * spread,
      y: this.#pan.y + (y - clientHeight / 2) * spread,
    };
  }

  locatePointer({ offsetX, offsetY }: Pick<MouseEvent, 'offsetX' | 'offsetY'>): Point {
    const { x, y } = this.#findShift();
    return { x: offsetX / this.pixelSize() - x, y: offsetY / this.pixelSize() - y };
  }

  locateSpeaker(roomIndex: number): number {
    return (this.scene.avatars.findPoint(roomIndex)?.x ?? 0) * this.pixelSize();
  }

  #findPlayerPoint(playerId: number): Point | undefined {
    const avatar = findPlayerAvatar(this.#room.avatars, playerId);
    return avatar && this.scene.avatars.findPoint(avatar.roomIndex);
  }

  #followKeptPlayer(): void {
    const point = this.#findPlayerPoint(this.#findKeptPlayer());
    const hasMoved = point?.x !== this.#keptPoint?.x || point?.y !== this.#keptPoint?.y;
    this.#keptPoint = point;
    if (!point || !hasMoved) return;
    const { x, y, zoom } = this.#findShift();
    this.#pan = {
      x: this.#pan.x - findExcess(point.x + x, this.element.width / zoom),
      y: this.#pan.y - findExcess(point.y + y, this.element.height / zoom),
    };
  }

  #locateOnScreen(point: Point): Point {
    const shift = this.#findShift();
    return { x: (point.x + shift.x) * this.pixelSize(), y: (point.y + shift.y) * this.pixelSize() };
  }

  #leaveRoom(art: RoomArt): void {
    this.#pan = { x: 0, y: 0 };
    this.#renderer.forgetFrames();
    art.leaveRoom();
  }

  #keepCorner(): void {
    const { height, style, width } = this.element;
    const hasSize = style.width !== '';
    this.#fit();
    if (!hasSize) return;
    const { zoom } = this.#framing;
    this.#pan = {
      x: this.#pan.x - (this.element.width - width) / 2 / zoom,
      y: this.#pan.y - (this.element.height - height) / 2 / zoom,
    };
  }

  #fit(): void {
    const { clientHeight = 0, clientWidth = 0 } = this.element.parentElement ?? {};
    const plainPixelSize = Math.max(1, Math.round(devicePixelRatio)) / devicePixelRatio;
    this.#cssPixelsPerPixel = this.#fixedPixelSize
      ? Math.max(this.#fixedPixelSize, 1 / devicePixelRatio)
      : plainPixelSize * this.#zoom;
    if (this.#fixedPixelSize) {
      this.#framing = { ...PLAIN_FRAMING, zoom: this.#fixedPixelSize / this.#cssPixelsPerPixel };
    }
    this.element.dataset['zoom'] = this.#zoom < 1 ? 'out' : 'in';
    this.#renderer.resize(
      Math.ceil(clientWidth / this.#cssPixelsPerPixel),
      Math.ceil(clientHeight / this.#cssPixelsPerPixel),
    );
    this.element.style.width = `${this.element.width * this.#cssPixelsPerPixel}px`;
    this.element.style.height = `${this.element.height * this.#cssPixelsPerPixel}px`;
    this.#schedule.request();
  }

  #hasSize(): boolean {
    return this.element.width > 0 && this.element.height > 0;
  }

  #draw(now: number, deadline = now + FRAME_WORK_MILLISECONDS): number {
    const urgency = this.scene.update(now, this.#renderer.planFrame(deadline));
    if (isHeldBack(urgency)) {
      this.#renderer.postpone(urgency === 'building');
      return now;
    }
    this.#followKeptPlayer();
    if (this.#director) this.#letDirect(this.#director, now);
    const shift = this.#findShift();
    const isDrawn = this.#renderer.draw(this.scene, shift, { deadline, urgency });
    this.#onShift?.({ x: shift.x * this.pixelSize(), y: shift.y * this.pixelSize() });
    this.followers.update();
    if (!isDrawn) return now;
    return Math.min(this.scene.nextChangeAt, this.#director?.findNextChange(now) ?? Number.POSITIVE_INFINITY);
  }

  #letDirect(director: Director, now: number): void {
    const center = this.#findCenter();
    const { focus, ...framing } = director.direct({ x: center.x - this.#pan.x, y: center.y - this.#pan.y }, now);
    this.#pan = { x: center.x - focus.x, y: center.y - focus.y };
    this.#framing = framing;
  }

  #findCenter(): Point {
    const { length, width } = this.#room.floorPlan;
    return projectPosition({ x: width / 2, y: length / 2, z: 0 });
  }

  #findShift(): RoomShift {
    const center = this.#findCenter();
    const { sway, zoom } = this.#framing;
    return {
      x: Math.round((this.element.width / 2 / zoom - center.x + this.#pan.x + sway.x) * zoom) / zoom,
      y: Math.round((this.element.height / 2 / zoom - center.y + this.#pan.y + sway.y) * zoom) / zoom,
      zoom,
    };
  }
}
