import {
  type ArtBundle,
  type AvatarEffect,
  type AvatarMarks,
  BODY_BUNDLE,
  type Dance,
  FigureArt,
  type FigureAssets,
  findNoteColorNumber,
  type FurnitureArt,
  type FurnitureLookLoader,
  type Landscape,
  type PetArt,
  type EquippedFigure,
  type PictureLoader,
  readAvatarMarks,
  readDance,
  readFurnitureArt,
  readLandscape,
  readPetArt,
  readPetFigure,
  readSpriteAssets,
  readSurfacePatterns,
  type SurfacePatterns,
  Wardrobe,
} from '@volt/scene';
import {
  type FurnitureNames,
  nameFurnitureArt,
  nameFurnitureIcon,
  UNKNOWN_FURNITURE,
} from '../hotel-files/furniture-names.ts';
import { FurniturePictures } from './furniture-pictures.ts';
import type { GroupBadgeComposer } from './group-badge-composer.ts';
import type { HabbiconLoader } from './habbicon-loader.ts';
import { keepText } from '../hotel-files/keep-loaded.ts';
import { loadText } from '../hotel-files/load-text.ts';
import { RecentArt } from './recent-art.ts';

const DEFAULT_LANDSCAPE = 'default';
const EMPTY_BUNDLE: ArtBundle = {
  description: undefined,
  palette: new Uint32Array(),
  colorIndexes: new Uint8Array(),
};

interface ArtLoader {
  readonly load: (url: string) => Promise<ArtBundle | undefined>;
}

export interface ArtSources {
  readonly assetUrl: string;
  readonly furnitureIconUrl: string;
  readonly locateBadge: (code: string) => string;
  readonly loader: ArtLoader;
  readonly names: Promise<FurnitureNames>;
  readonly wardrobe: Promise<Wardrobe>;
  readonly badgeComposer: GroupBadgeComposer;
  readonly openHabbicons: () => Promise<HabbiconLoader>;
}

const loadStandIns = () => import('./stand-in-art.ts');

const readLines = (text: string): readonly string[] => text.split('\n');

export const dressPlainly = (figure: string): EquippedFigure => ({ figure, carriedItemId: 0, signNumber: undefined });

export const loadWardrobe = async (url: string, onMissing?: () => void): Promise<Wardrobe> => {
  try {
    return new Wardrobe(JSON.parse(await loadText(url)));
  } catch (error) {
    reportError(error);
    onMissing?.();
    return new Wardrobe({});
  }
};

const MOST_FIGURES = 150;
const MOST_FIGURE_BUNDLES = 400;

export class RoomArt {
  readonly loadHabbicon: HabbiconLoader['load'];
  readonly loadPicture: PictureLoader;
  readonly forgetPicture: FurniturePictures['forget'];
  readonly #pictures: FurniturePictures;
  readonly #assetUrl: string;
  readonly #loader: ArtLoader;
  readonly #names: Promise<FurnitureNames>;
  readonly #wardrobe: Promise<Wardrobe>;
  readonly #figureAssets = new RecentArt<Promise<FigureAssets>>(MOST_FIGURE_BUNDLES);
  readonly #figureArt = new RecentArt<Promise<FigureArt | undefined>>(MOST_FIGURES);
  readonly #furnitureArt = new RecentArt<Promise<FurnitureArt | undefined>>();
  readonly #petArt = new RecentArt<Promise<PetArt | undefined>>();
  readonly #effects = new RecentArt<Promise<AvatarEffect | undefined>>();
  readonly #dances = new RecentArt<Promise<Dance>>();
  readonly #landscapes = new RecentArt<Promise<Landscape | undefined>>();

  readonly #loadEffectNames: () => Promise<readonly string[]>;
  readonly #loadPetNames: () => Promise<readonly string[]>;

  constructor(sources: ArtSources) {
    const { assetUrl, badgeComposer, furnitureIconUrl, loader, locateBadge, names, openHabbicons, wardrobe } = sources;
    this.#pictures = new FurniturePictures({
      composeGroupBadge: badgeComposer.compose,
      locateBadge,
      locateIcon: async ({ kind, typeId }) =>
        `${furnitureIconUrl}/${nameFurnitureIcon((await names)[kind].get(typeId)?.className ?? '')}`,
      loadFigure: (figure) => this.loadPlainFigure(figure),
    });
    this.loadPicture = this.#pictures.load;
    this.forgetPicture = this.#pictures.forget;
    this.loadHabbicon = async (habbiconId) => (await openHabbicons()).load(habbiconId);
    this.#assetUrl = assetUrl;
    this.#loader = loader;
    this.#names = names;
    this.#wardrobe = wardrobe;
    this.#loadEffectNames = keepText(`${assetUrl}/packed/effect-names.txt`, readLines);
    this.#loadPetNames = keepText(`${assetUrl}/packed/pet-names.txt`, readLines);
  }

  leaveRoom(): void {
    for (const art of [
      this.#figureAssets,
      this.#figureArt,
      this.#furnitureArt,
      this.#petArt,
      this.#effects,
      this.#dances,
      this.#landscapes,
      this.#pictures,
    ]) {
      art.leaveRoom();
    }
  }

  readonly loadSurfacePatterns = async (): Promise<SurfacePatterns> =>
    readSurfacePatterns(await this.#loadBundle('packed', 'room'));

  readonly loadLandscape = (id: string): Promise<Landscape | undefined> =>
    this.#landscapes.find(
      id,
      async (forget) =>
        readLandscape(await this.#loadBundle('packed/landscapes', encodeURIComponent(id), forget)) ??
        readLandscape(await this.#loadBundle('packed/landscapes', DEFAULT_LANDSCAPE, forget)),
    );

  readonly loadAvatarMarks = async (): Promise<AvatarMarks> =>
    readAvatarMarks(await this.#loadBundle('packed', 'marks'));

  readonly loadRareMarks = async (): Promise<AvatarMarks> =>
    readAvatarMarks(await this.#loadBundle('packed', 'rare-marks'));

  readonly loadDance = (danceNumber: number): Promise<Dance> =>
    this.#dances.find(String(danceNumber), async (forget) =>
      readDance((await this.#loadBundle('effect', `Dance${danceNumber}`, forget)).description),
    );

  readonly loadEffect = (effectNumber: number): Promise<AvatarEffect | undefined> =>
    this.#effects.find(String(effectNumber), async (forget) => {
      try {
        const [{ loadEffectArt }, names] = await Promise.all([import('./effect-art.ts'), this.#loadEffectNames()]);
        const loadBundle = (name: string) => this.#loadBundle('effect', name, forget);
        const effect = await loadEffectArt(effectNumber, { names, loadBundle });
        if (!effect) forget();
        return effect;
      } catch (error) {
        reportError(error);
        forget();
        return undefined;
      }
    });

  readonly loadPetArt = (typeId: number): Promise<PetArt | undefined> =>
    this.#petArt.find(String(typeId), async (forget) => {
      const name = (await this.#loadPetNames())[typeId];
      if (!name) forget();
      const art = name && readPetArt(name, await this.#loadBundle('pet', name, forget));
      return art || (await loadStandIns()).STAND_IN_PET;
    });

  readonly loadFigureArt = async (equippedFigure: EquippedFigure): Promise<FigureArt> =>
    (await this.findFigureArt(equippedFigure)) ?? (await loadStandIns()).STAND_IN_FIGURE;

  readonly loadPlainFigure = (figure: string): Promise<FigureArt> => this.loadFigureArt(dressPlainly(figure));

  readonly loadPetOf = (figure: string): Promise<PetArt | undefined> => this.loadPetArt(readPetFigure(figure).typeId);

  readonly findFigureArt = (equippedFigure: EquippedFigure): Promise<FigureArt | undefined> =>
    this.#figureArt.find(Object.values(equippedFigure).join(), (forget) => this.#composeFigure(equippedFigure, forget));

  readonly loadFurnitureLook: FurnitureLookLoader = async (kind, { state, typeId }) => {
    const name = (await this.#names)[kind].get(typeId) ?? UNKNOWN_FURNITURE;
    const art =
      (await this.#findFurnitureArt(nameFurnitureArt(name, state))) ?? (await loadStandIns()).STAND_IN_FURNITURE[kind];
    if (!art) return undefined;
    return {
      art,
      colorNumber: art.purpose === 'note' ? findNoteColorNumber(art, state) : name.colorNumber,
      posture: name.posture,
    };
  };

  #findFurnitureArt(artName: string): Promise<FurnitureArt | undefined> {
    return this.#furnitureArt.find(artName, async (forget) =>
      readFurnitureArt(artName, await this.#loadBundle('furniture', artName, forget)),
    );
  }

  async #composeFigure(equippedFigure: EquippedFigure, forget: () => void): Promise<FigureArt | undefined> {
    const parts = (await this.#wardrobe).dress(equippedFigure);
    const bundleNames = new Set(parts.map(({ bundleName }) => bundleName)).add(BODY_BUNDLE);
    const bundles = await Promise.all(
      [...bundleNames].map(async (bundleName) => [bundleName, await this.#findFigureAssets(bundleName)] as const),
    );
    if (bundles.some(([, { size }]) => size === 0)) forget();
    const assetsByBundle = new Map(bundles);
    const hasArt = parts.some(({ bundleName, id }) => id !== '' && assetsByBundle.get(bundleName)?.size);
    return hasArt ? new FigureArt(parts, assetsByBundle) : undefined;
  }

  #findFigureAssets(bundleName: string): Promise<FigureAssets> {
    return this.#figureAssets.find(bundleName, async (forget) =>
      readSpriteAssets(await this.#loadBundle('figure', bundleName, forget)),
    );
  }

  async #loadBundle(directory: string, bundleName: string, onMissing?: () => void): Promise<ArtBundle> {
    const bundle = await this.#loader.load(`${this.#assetUrl}/${directory}/${bundleName}.volt`);
    if (!bundle) onMissing?.();
    return bundle ?? EMPTY_BUNDLE;
  }
}
