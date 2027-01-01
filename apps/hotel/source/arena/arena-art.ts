import { enlargeSmallArt } from '@volt/scene';
import type { ArenaPlan } from '@volt/world';
import type { FurnitureName, FurnitureNames } from '../hotel-files/furniture-names.ts';
import type { ArtSources } from '../room-view/room-art.ts';
import { SCENERY_CLASS } from './arena-scenery.ts';

const SNOWBALL_CLASS = 'snst_snowball';

const nameFurniture = (className: string): FurnitureName => ({
  className,
  artName: className,
  colorNumber: 0,
  posture: undefined,
});

export class ArenaTypes {
  readonly #classNames: readonly string[];

  constructor({ furniture }: ArenaPlan) {
    this.#classNames = [...new Set([SNOWBALL_CLASS, ...furniture.map(({ className }) => className)])].filter(
      (className) => className !== SCENERY_CLASS,
    );
  }

  get snowball(): number {
    return this.find(SNOWBALL_CLASS);
  }

  get names(): FurnitureNames {
    return {
      floor: new Map(this.#classNames.map((className, typeId) => [typeId, nameFurniture(className)])),
      wall: new Map(),
    };
  }

  find(className: string): number {
    return this.#classNames.indexOf(className);
  }
}

export const createArenaArtSources = (artSources: ArtSources, types: ArenaTypes): ArtSources => ({
  ...artSources,
  names: Promise.resolve(types.names),
  loader: {
    load: async (url) => {
      const bundle = await artSources.loader.load(url);
      return bundle && url.includes('/furniture/') ? enlargeSmallArt(bundle) : bundle;
    },
  },
});
