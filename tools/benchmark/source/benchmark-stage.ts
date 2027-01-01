import { BundleLoader } from '@volt/assets';
import { GroupBadgeComposer } from '@volt/hotel/group-badge-composer.ts';
import { HabbiconLoader } from '@volt/hotel/habbicon-loader.ts';
import { loadWardrobe, RoomArt } from '@volt/hotel/room-art.ts';
import { RoomCanvas } from '@volt/hotel/room-canvas.ts';
import { Groups, Room } from '@volt/world';
import { DrawProbe } from './draw-probe.ts';
import { FURNITURE_NAMES } from './furniture-models.ts';
import { enterRoom, type RoomPlan } from './plan-room.ts';
import { WatchedLoader } from './watched-loader.ts';

const ASSET_URL = '/assets';

export class BenchmarkStage {
  readonly room = new Room();
  readonly probe = new DrawProbe();
  readonly canvas: RoomCanvas;
  readonly #loader: WatchedLoader;
  readonly #wardrobe = loadWardrobe(`${ASSET_URL}/packed/wardrobe.json`);

  constructor(container: Element) {
    const loader = new BundleLoader();
    this.#loader = new WatchedLoader(loader);
    const habbicons = new HabbiconLoader(loader, `${ASSET_URL}/packed/habbicons.volt`);
    const art = new RoomArt({
      assetUrl: ASSET_URL,
      furnitureIconUrl: `${ASSET_URL}/icons`,
      loader: this.#loader,
      badgeComposer: new GroupBadgeComposer({
        assetUrl: ASSET_URL,
        loader,
        groups: new Groups(),
        requestBadgeKit: () => undefined,
      }),
      openHabbicons: () => Promise.resolve(habbicons),
      locateBadge: (code) => code,
      names: Promise.resolve(FURNITURE_NAMES),
      wardrobe: this.#wardrobe,
    });
    this.canvas = new RoomCanvas(this.room, art);
    this.probe.watchScene(this.canvas.scene);
    this.canvas.attachTo(container);
  }

  get missingArtCount(): number {
    return this.#loader.missingUrls.size;
  }

  async prepare(): Promise<void> {
    await this.#wardrobe;
  }

  async openRoom(plan: RoomPlan): Promise<number> {
    const startedAt = performance.now();
    this.#loader.expectArt();
    this.probe.measure(() => enterRoom(this.room, plan));
    return (await this.#findShownMoment()) - startedAt;
  }

  #findShownMoment(): Promise<number> {
    let shownAt = 0;
    return new Promise((resolve) => {
      const follow = (): void => {
        if (shownAt < this.#loader.lastChangeAt) shownAt = this.probe.lastDrawAt;
        if (this.#loader.isQuiet(performance.now())) resolve(shownAt);
        else requestAnimationFrame(follow);
      };
      requestAnimationFrame(follow);
    });
  }
}
