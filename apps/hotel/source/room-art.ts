import type { Portrait, TurnedFigure } from '@volt/interface';
import type { Avatar } from '@volt/world';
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
  readAvatarEffect,
  readAvatarMarks,
  readDance,
  readFurnitureArt,
  readLandscape,
  readPetArt,
  readPetFigure,
  readSpriteAssets,
  readSurfacePatterns,
  type SpriteImage,
  type SurfacePatterns,
  Wardrobe,
} from '@volt/scene';
import { loadArtNames } from './art-names.ts';
import { type FurnitureNames, nameFurnitureIcon } from './furniture-names.ts';
import { FurniturePictures } from './furniture-pictures.ts';
import type { GroupBadgeComposer } from './group-badge-composer.ts';
import type { HabbiconLoader } from './habbicon-loader.ts';
import { loadText } from './load-text.ts';
import { paintImage } from './paint-image.ts';
import { paintPortrait } from './paint-portrait.ts';
import { RecentArt } from './recent-art.ts';

const POSTER_NAME = 'poster';
const FACE_PREFIX = 'hd-';
const DEFAULT_LANDSCAPE = 'default';
const PET_BACKDROP = 'transparent';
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
  readonly habbicons: HabbiconLoader;
}

type Likeness = Pick<Avatar, 'figure' | 'kind'>;

export const loadWardrobe = async (url: string): Promise<Wardrobe> =>
  new Wardrobe(JSON.parse((await loadText(url)) || '{}'));

export class RoomArt {
  readonly loadHabbicon: HabbiconLoader['load'];
  readonly loadPicture: PictureLoader;
  readonly #pictures: FurniturePictures;
  readonly #assetUrl: string;
  readonly #loader: ArtLoader;
  readonly #names: Promise<FurnitureNames>;
  readonly #wardrobe: Promise<Wardrobe>;
  readonly #badgeComposer: GroupBadgeComposer;
  readonly #groupBadges = new RecentArt<Promise<SpriteImage>>();
  readonly #figureAssets = new RecentArt<Promise<FigureAssets>>();
  readonly #figureArt = new RecentArt<Promise<FigureArt>>();
  readonly #furnitureArt = new RecentArt<Promise<FurnitureArt | undefined>>();
  readonly #petArt = new RecentArt<Promise<PetArt | undefined>>();
  readonly #effects = new RecentArt<Promise<AvatarEffect | undefined>>();
  readonly #dances = new RecentArt<Promise<Dance>>();
  readonly #landscapes = new RecentArt<Promise<Landscape | undefined>>();

  #effectNames: Promise<readonly string[]> | undefined;
  #petNames: Promise<readonly string[]> | undefined;

  constructor(sources: ArtSources) {
    const { assetUrl, badgeComposer, furnitureIconUrl, habbicons, loader, locateBadge, names, wardrobe } = sources;
    this.#pictures = new FurniturePictures({
      locateBadge,
      locateIcon: async ({ kind, typeId }) =>
        `${furnitureIconUrl}/${nameFurnitureIcon((await names)[kind].get(typeId)?.className ?? '')}`,
      loadFigure: (figure) => this.#loadPlainFigure(figure),
    });
    this.loadPicture = this.#pictures.load;
    this.loadHabbicon = habbicons.load;
    this.#assetUrl = assetUrl;
    this.#badgeComposer = badgeComposer;
    this.#loader = loader;
    this.#names = names;
    this.#wardrobe = wardrobe;
  }

  leaveRoom(): void {
    for (const art of [
      this.#groupBadges,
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
      async () =>
        readLandscape(await this.#loadBundle('packed/landscapes', encodeURIComponent(id))) ??
        readLandscape(await this.#loadBundle('packed/landscapes', DEFAULT_LANDSCAPE)),
    );

  readonly loadAvatarMarks = async (): Promise<AvatarMarks> =>
    readAvatarMarks(await this.#loadBundle('packed', 'marks'));

  readonly loadDance = (danceNumber: number): Promise<Dance> =>
    this.#dances.find(String(danceNumber), async () =>
      readDance((await this.#loadBundle('effect', `Dance${danceNumber}`)).description),
    );

  readonly loadEffect = (effectNumber: number): Promise<AvatarEffect | undefined> =>
    this.#effects.find(String(effectNumber), async () => {
      this.#effectNames ??= loadArtNames(`${this.#assetUrl}/packed/effect-names.txt`);
      const name = (await this.#effectNames)[effectNumber];
      return name ? readAvatarEffect(name, await this.#loadBundle('effect', name)) : undefined;
    });

  readonly loadPetArt = (typeId: number): Promise<PetArt | undefined> =>
    this.#petArt.find(String(typeId), async () => {
      this.#petNames ??= loadArtNames(`${this.#assetUrl}/packed/pet-names.txt`);
      const name = (await this.#petNames)[typeId];
      return name ? readPetArt(name, await this.#loadBundle('pet', name)) : undefined;
    });

  readonly loadFigureArt = (equippedFigure: EquippedFigure): Promise<FigureArt> =>
    this.#figureArt.find(Object.values(equippedFigure).join(), () => this.#composeFigure(equippedFigure));

  readonly loadPortrait = async ({ figure, kind }: Likeness): Promise<Portrait | undefined> => {
    if (kind === 'pet') {
      const head = (await this.#loadPetOf(figure))?.portray(figure);
      return head && { face: paintImage(head), shirtColor: PET_BACKDROP };
    }
    const portrait = (await this.#loadPlainFigure(figure)).portray();
    return portrait && paintPortrait(portrait);
  };

  readonly loadFigureImage = async ({ figure, kind }: Likeness): Promise<ImageData | undefined> => {
    const image =
      kind === 'pet'
        ? (await this.#loadPetOf(figure))?.drawFullFigure(figure)
        : (await this.#loadPlainFigure(figure)).drawFullFigure();
    return image && paintImage(image);
  };

  readonly loadTurnedFigure = async (figure: string, direction: number): Promise<TurnedFigure | undefined> => {
    const image = (await this.#loadPlainFigure(figure)).drawFullFigure(direction);
    return image && { picture: paintImage(image), x: image.offsetX, y: image.offsetY };
  };

  readonly loadGarmentImage = async (garment: string): Promise<ImageData | undefined> => {
    const art = await this.#loadPlainFigure(garment);
    const image = garment.startsWith(FACE_PREFIX) ? art.portray()?.head : art.drawGarment();
    return image && paintImage(image);
  };

  readonly loadFurnitureLook: FurnitureLookLoader = async (kind, { groupLook, state, typeId }) => {
    const names = await this.#names;
    const name = names[kind].get(typeId);
    if (!name) return undefined;
    const { colorNumber, posture } = name;
    const artName = name.artName === POSTER_NAME ? `${POSTER_NAME}${state}` : name.artName;
    const art = await this.#furnitureArt.find(artName, async () =>
      readFurnitureArt(artName, await this.#loadBundle('furniture', artName)),
    );
    if (!art) return undefined;
    return {
      art,
      colorNumber: art.purpose === 'note' ? findNoteColorNumber(art, state) : colorNumber,
      groupBadge: art.hasGroupBadge && groupLook ? await this.#loadGroupBadge(groupLook.badge) : undefined,
      posture,
    };
  };

  #loadGroupBadge(code: string): Promise<SpriteImage> {
    return this.#groupBadges.find(code, () => this.#badgeComposer.compose(code));
  }

  #loadPetOf(figure: string): Promise<PetArt | undefined> {
    return this.loadPetArt(readPetFigure(figure).typeId);
  }

  #loadPlainFigure(figure: string): Promise<FigureArt> {
    return this.loadFigureArt({ figure, carriedItemId: 0, signNumber: undefined });
  }

  async #composeFigure(equippedFigure: EquippedFigure): Promise<FigureArt> {
    const parts = (await this.#wardrobe).dress(equippedFigure);
    const bundleNames = new Set(parts.map(({ bundleName }) => bundleName)).add(BODY_BUNDLE);
    const bundles = await Promise.all(
      [...bundleNames].map(async (bundleName) => [bundleName, await this.#findFigureAssets(bundleName)] as const),
    );
    return new FigureArt(parts, new Map(bundles));
  }

  #findFigureAssets(bundleName: string): Promise<FigureAssets> {
    return this.#figureAssets.find(bundleName, async () =>
      readSpriteAssets(await this.#loadBundle('figure', bundleName)),
    );
  }

  async #loadBundle(directory: string, bundleName: string): Promise<ArtBundle> {
    return (await this.#loader.load(`${this.#assetUrl}/${directory}/${bundleName}.volt`)) ?? EMPTY_BUNDLE;
  }
}
