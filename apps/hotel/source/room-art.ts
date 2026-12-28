import { BundleLoader, type PixelSheet } from '@volt/assets';
import {
  type FurnitureArt,
  type FurnitureLook,
  readFurnitureArt,
  readSurfacePatterns,
  type SurfacePatterns,
} from '@volt/scene';
import { type FurnitureNames, loadFurnitureNames } from './furniture-names.ts';

const ROOM_SHEET = 'room';

export class RoomArt {
  readonly #assetUrl: string;
  readonly #loader = new BundleLoader();
  readonly #names: Promise<FurnitureNames>;
  readonly #sheets = new Map<string, PixelSheet>();
  readonly #furnitureArt = new Map<string, Promise<FurnitureArt | undefined>>();

  constructor(assetUrl: string) {
    this.#assetUrl = assetUrl;
    this.#names = loadFurnitureNames(`${assetUrl}/packed/furniture-names.txt`);
  }

  readonly findSheet = (sheetName: string): PixelSheet | undefined => this.#sheets.get(sheetName);

  readonly loadSurfacePatterns = async (): Promise<SurfacePatterns> =>
    readSurfacePatterns(ROOM_SHEET, await this.#loadDescription(ROOM_SHEET, `${this.#assetUrl}/packed/room.hab`));

  readonly loadFurnitureLook = async (typeId: number): Promise<FurnitureLook | undefined> => {
    const names = await this.#names;
    const [artName = '', colorNumber = '0'] = names.floor.get(typeId)?.split('*') ?? [];
    const art = await this.#loadFurnitureArt(artName);
    return art && { art, colorNumber: Number(colorNumber) };
  };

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
