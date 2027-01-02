import type { RoomArt } from '@volt/hotel/room-art.ts';
import { disguiseHolders } from '@volt/hotel/wired-view.ts';
import { type Point, projectPosition, RoomScene } from '@volt/scene';
import { RoomLamps } from '@volt/scene/lamps';
import { showRoom } from '@volt/session/show-room.ts';
import { RoomRenderer } from '@volt/webgl';
import { Disguises, type Groups, Room } from '@volt/world';
import type { PhotoRoom, PhotoView } from './camera-job.ts';
import { frameLayers } from './frame-layers.ts';
import { LoadingWatch } from './loading-watch.ts';
import { hasSameLamps } from './same-lamps.ts';

const readBytes = (text: string): Uint8Array => {
  const binary = atob(text.replaceAll('-', '+').replaceAll('_', '/'));
  const bytes = new Uint8Array(binary.length);
  for (let place = 0; place < binary.length; place += 1) bytes[place] = binary.charCodeAt(place);
  return bytes;
};

const locateCorner = (view: PhotoView): Point => {
  const location = projectPosition({ x: view.locationX, y: view.locationY, z: view.locationZ });
  return {
    x: Math.round(view.x - view.offsetX - Math.trunc(view.width / 2) + location.x),
    y: Math.round(view.y - view.offsetY - Math.trunc(view.height / 2) + location.y),
  };
};

const ignoreChange = (): void => undefined;

const OPENING_MOMENT = 0;
const PHOTO_MOMENT = 9_500;
const LAMP_STEP_MILLISECONDS = 100;

export class PhotoStage {
  readonly #canvas = document.createElement('canvas');
  readonly #renderer = new RoomRenderer(this.#canvas);
  readonly #room = new Room();
  readonly #wiredRoom = { disguises: new Disguises(this.#room) };
  readonly #watch = new LoadingWatch();
  readonly #groups: Groups;
  readonly #scene: RoomScene;
  #shownRoom: PhotoRoom | undefined;

  constructor(groups: Groups, art: RoomArt) {
    this.#groups = groups;
    const { watch } = this.#watch;
    this.#scene = new RoomScene(
      this.#room,
      {
        loadAvatarMarks: watch(art.loadAvatarMarks),
        loadDance: watch(art.loadDance),
        loadEffect: watch(art.loadEffect),
        loadFigureArt: watch(art.loadFigureArt),
        loadFurnitureLook: watch(art.loadFurnitureLook),
        loadHabbicon: watch(art.loadHabbicon),
        loadLandscape: watch(art.loadLandscape),
        loadPetArt: watch(art.loadPetArt),
        loadPicture: watch(art.loadPicture),
        loadRareMarks: watch(art.loadRareMarks),
        loadSurfacePatterns: watch(art.loadSurfacePatterns),
      },
      ignoreChange,
    );
    disguiseHolders({ scene: this.#scene }, this.#wiredRoom.disguises);
    this.#room.subscribe(({ kind }) => {
      if (kind !== 'cleared') return;
      this.#renderer.forgetFrames();
      art.leaveRoom();
    });
  }

  async open(): Promise<void> {
    await this.#watch.finish();
  }

  async show(room: PhotoRoom): Promise<void> {
    const { lamps, packets } = room;
    if (packets === this.#shownRoom?.packets && hasSameLamps(lamps, this.#shownRoom.lamps)) return;
    this.#shownRoom = undefined;
    const world = { groups: this.#groups, room: this.#room, wiredRoom: this.#wiredRoom };
    showRoom(world, readBytes(packets), OPENING_MOMENT);
    const roomLamps = new RoomLamps();
    if (lamps) roomLamps.showLamps(lamps);
    this.#scene.addLamps(roomLamps);
    await this.#watch.finish();
    await this.#compose(OPENING_MOMENT);
    this.#brighten(roomLamps);
    this.#shownRoom = room;
  }

  async photograph(view: PhotoView): Promise<HTMLCanvasElement> {
    await this.#compose(PHOTO_MOMENT);
    this.#draw(view);
    return this.#canvas;
  }

  #brighten(lamps: RoomLamps): void {
    const budget = this.#renderer.planFrame(Number.POSITIVE_INFINITY);
    for (let moment = OPENING_MOMENT; lamps.nextChangeAt <= moment; moment += LAMP_STEP_MILLISECONDS) {
      this.#scene.update(moment, budget);
    }
  }

  async #compose(moment: number): Promise<void> {
    const budget = this.#renderer.planFrame(Number.POSITIVE_INFINITY);
    this.#scene.update(moment, budget);
    await this.#watch.finish();
    this.#scene.update(moment, budget);
  }

  #draw(view: PhotoView): void {
    const corner = locateCorner(view);
    const { cropHeight: height, cropWidth: width } = view;
    const { backdrop, darkArea, lampLight, layers, light } = this.#scene;
    const picture = { backdrop, darkArea, lampLight, light, layers: frameLayers(layers, { ...corner, width, height }) };
    this.#renderer.resize(width, height);
    this.#renderer.draw(
      picture,
      { x: -corner.x, y: -corner.y, zoom: 1 },
      { deadline: Number.POSITIVE_INFINITY, urgency: 'now' },
    );
  }
}
