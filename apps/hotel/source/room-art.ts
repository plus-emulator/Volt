import { BundleLoader, type PixelSheet } from '@volt/assets';
import {
  FigureArt,
  type Frame,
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

const ROOM_SHEET = 'room';
const LANDSCAPE_SHEET = 'landscape';
const BODY_BUNDLE = 'hh_human_body';
const POSTER_NAME = 'poster';
const HALF_OPAQUE = 128;
const ALPHA_SHIFT = 24;

const loadWardrobe = async (url: string): Promise<Wardrobe> => new Wardrobe(await (await fetch(url)).json());

export class RoomArt {
  readonly #assetUrl: string;
  readonly #loader = new BundleLoader();
  readonly #names: Promise<FurnitureNames>;
  readonly #wardrobe: Promise<Wardrobe>;
  readonly #figureAssets = new Map<string, Promise<ReadonlyMap<string, SpriteAsset>>>();
  readonly #figureArt = new Map<string, Promise<FigureArt>>();
  readonly #sheets = new Map<string, PixelSheet>();
  readonly #furnitureArt = new Map<string, Promise<FurnitureArt | undefined>>();

  constructor(assetUrl: string, names: Promise<FurnitureNames>) {
    this.#assetUrl = assetUrl;
    this.#names = names;
    this.#wardrobe = loadWardrobe(`${assetUrl}/packed/wardrobe.json`);
  }

  readonly findSheet = (sheetName: string): PixelSheet | undefined => this.#sheets.get(sheetName);

  readonly isOpaque = ({ sheetName, x: left, y: top }: Frame, x: number, y: number): boolean => {
    const sheet = this.#sheets.get(sheetName);
    const colorIndex = sheet?.colorIndexes[(top + y) * sheet.width + left + x] ?? 0;
    return (sheet?.palette[colorIndex] ?? 0) >>> ALPHA_SHIFT >= HALF_OPAQUE;
  };

  readonly loadSurfacePatterns = async (): Promise<SurfacePatterns> =>
    readSurfacePatterns(ROOM_SHEET, await this.#loadDescription(ROOM_SHEET, `${this.#assetUrl}/packed/room.hab`));

  readonly loadLandscapes = async (): Promise<ReadonlyMap<string, Landscape>> =>
    readLandscapes(
      LANDSCAPE_SHEET,
      await this.#loadDescription(LANDSCAPE_SHEET, `${this.#assetUrl}/packed/landscape.hab`),
    );

  readonly loadFigureArt = (figure: string): Promise<FigureArt> => {
    const knownArt = this.#figureArt.get(figure);
    if (knownArt) return knownArt;
    const art = this.#composeFigure(figure);
    this.#figureArt.set(figure, art);
    return art;
  };

  readonly loadFurnitureLook: FurnitureLookLoader = async (kind, { state, typeId }) => {
    const names = await this.#names;
    const name = names[kind].get(typeId);
    if (!name) return undefined;
    const { artName, colorNumber, posture } = name;
    const art = await this.#loadFurnitureArt(artName === POSTER_NAME ? `${POSTER_NAME}${state}` : artName);
    return art && { art, colorNumber, posture };
  };

  async #composeFigure(figure: string): Promise<FigureArt> {
    const parts = (await this.#wardrobe).dress(figure);
    const bundleNames = new Set(parts.map(({ bundleName = BODY_BUNDLE }) => bundleName)).add(BODY_BUNDLE);
    const bundles = await Promise.all([...bundleNames].map((bundleName) => this.#loadFigureAssets(bundleName)));
    return new FigureArt(parts, new Map(bundles.flatMap((assets) => [...assets])));
  }

  #loadFigureAssets(bundleName: string): Promise<ReadonlyMap<string, SpriteAsset>> {
    const knownAssets = this.#figureAssets.get(bundleName);
    if (knownAssets) return knownAssets;
    const assets = this.#loadDescription(bundleName, `${this.#assetUrl}/figure/${bundleName}.hab`).then((description) =>
      readSpriteAssets(bundleName, description),
    );
    this.#figureAssets.set(bundleName, assets);
    return assets;
  }

  #loadFurnitureArt(artName: string): Promise<FurnitureArt | undefined> {
    const knownArt = this.#furnitureArt.get(artName);
    if (knownArt) return knownArt;
    const art = this.#loadDescription(artName, `${this.#assetUrl}/furniture/${artName}.hab`).then((description) =>
      readFurnitureArt(artName, description),
    );
    this.#furnitureArt.set(artName, art);
    return art;
  }

  async #loadDescription(sheetName: string, url: string): Promise<unknown> {
    const bundle = await this.#loader.load(url);
    if (bundle?.sheet) this.#sheets.set(sheetName, bundle.sheet);
    return bundle?.description;
  }
}
