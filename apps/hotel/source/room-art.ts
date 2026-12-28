import { type AssetBundle, BundleLoader } from '@volt/assets';
import {
  FigureArt,
  type FurnitureArt,
  type FurnitureLookLoader,
  type Landscape,
  readFurnitureArt,
  readLandscapes,
  readSpriteAssets,
  readSurfacePatterns,
  type SpriteAsset,
  type SurfacePatterns,
  Wardrobe,
} from '@volt/scene';
import type { FurnitureNames } from './furniture-names.ts';
import { RecentArt } from './recent-art.ts';

const BODY_BUNDLE = 'hh_human_body';
const POSTER_NAME = 'poster';
const EMPTY_BUNDLE: AssetBundle = { description: undefined, sheet: undefined };

const loadWardrobe = async (url: string): Promise<Wardrobe> => new Wardrobe(await (await fetch(url)).json());

export class RoomArt {
  readonly #assetUrl: string;
  readonly #loader = new BundleLoader();
  readonly #names: Promise<FurnitureNames>;
  readonly #wardrobe: Promise<Wardrobe>;
  readonly #figureAssets = new RecentArt((bundleName) => this.#loadFigureAssets(bundleName));
  readonly #figureArt = new RecentArt((figure) => this.#composeFigure(figure));
  readonly #furnitureArt = new RecentArt((artName) => this.#loadFurnitureArt(artName));

  constructor(assetUrl: string, names: Promise<FurnitureNames>) {
    this.#assetUrl = assetUrl;
    this.#names = names;
    this.#wardrobe = loadWardrobe(`${assetUrl}/packed/wardrobe.json`);
  }

  leaveRoom(): void {
    for (const art of [this.#figureAssets, this.#figureArt, this.#furnitureArt]) art.leaveRoom();
  }

  readonly loadSurfacePatterns = async (): Promise<SurfacePatterns> =>
    readSurfacePatterns('room', await this.#loadBundle('packed', 'room'));

  readonly loadLandscapes = async (): Promise<ReadonlyMap<string, Landscape>> =>
    readLandscapes('landscape', await this.#loadBundle('packed', 'landscape'));

  readonly loadFigureArt = (figure: string): Promise<FigureArt> => this.#figureArt.find(figure);

  readonly loadFurnitureLook: FurnitureLookLoader = async (kind, { state, typeId }) => {
    const names = await this.#names;
    const name = names[kind].get(typeId);
    if (!name) return undefined;
    const { artName, colorNumber, posture } = name;
    const art = await this.#furnitureArt.find(artName === POSTER_NAME ? `${POSTER_NAME}${state}` : artName);
    return art && { art, colorNumber, posture };
  };

  async #composeFigure(figure: string): Promise<FigureArt> {
    const parts = (await this.#wardrobe).dress(figure);
    const bundleNames = new Set(parts.map(({ bundleName = BODY_BUNDLE }) => bundleName)).add(BODY_BUNDLE);
    const bundles = await Promise.all([...bundleNames].map((bundleName) => this.#figureAssets.find(bundleName)));
    return new FigureArt(parts, new Map(bundles.flatMap((assets) => [...assets])));
  }

  async #loadFigureAssets(bundleName: string): Promise<ReadonlyMap<string, SpriteAsset>> {
    return readSpriteAssets(bundleName, await this.#loadBundle('figure', bundleName));
  }

  async #loadFurnitureArt(artName: string): Promise<FurnitureArt | undefined> {
    return readFurnitureArt(artName, await this.#loadBundle('furniture', artName));
  }

  async #loadBundle(directory: string, bundleName: string): Promise<AssetBundle> {
    return (await this.#loader.load(`${this.#assetUrl}/${directory}/${bundleName}.hab`)) ?? EMPTY_BUNDLE;
  }
}
