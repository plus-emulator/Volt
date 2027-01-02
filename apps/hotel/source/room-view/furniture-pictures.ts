import {
  chooseDirection,
  type FigureArt,
  findPictureArea,
  type FurnitureArt,
  type LayerPicture,
  type PictureLoader,
  type SpriteImage,
} from '@volt/scene';
import {
  dressMannequin,
  findThumbnailPath,
  type FloorFurniture,
  type FurnitureType,
  listFloatingFurniture,
  readBadgeDisplay,
  readMannequin,
  readPhoto,
  readResolution,
} from '@volt/world';
import { BillboardPictures } from './billboard-pictures.ts';
import { cutPicture, loadImage } from './cut-picture.ts';
import { RecentArt } from './recent-art.ts';

interface PictureSources {
  readonly composeGroupBadge: (code: string) => Promise<SpriteImage>;
  readonly locateBadge: (code: string) => string;
  readonly locateIcon: (type: FurnitureType) => Promise<string>;
  readonly loadFigure: (figure: string) => Promise<FigureArt>;
}

interface PictureRequest {
  readonly name: string;
  readonly load: () => Promise<LayerPicture | undefined>;
}

type PictureFinder = (furniture: FloorFurniture, art: FurnitureArt) => PictureRequest | undefined;

const LEFT_DIRECTION = 2;
const BILLBOARDS: ReadonlySet<string> = new Set(['furniture_bb', 'furniture_bg']);

const loadPlainPicture = async (url: string): Promise<LayerPicture | undefined> => {
  const image = await loadImage(url);
  return cutPicture(image, (context) => context.drawImage(image, 0, 0));
};

const readTile = ({ frame, offsetX, offsetY }: SpriteImage): LayerPicture => ({
  width: frame.width,
  height: frame.height,
  tiles: [{ frame, x: offsetX, y: offsetY }],
});

const loadTiles = async (url: string): Promise<LayerPicture['tiles']> => {
  const picture = await loadPlainPicture(url).catch(() => undefined);
  return picture?.tiles ?? [];
};

const findPhoto: PictureFinder = ({ rotation, state }, art) => {
  const photo = readPhoto(state);
  const area = findPictureArea(art, rotation);
  if (!photo || !area) return undefined;
  const path = findThumbnailPath(photo);
  return {
    name: [path, art.name, rotation].join(),
    load: async () => {
      const isOnLeftWall = chooseDirection(art, rotation) === LEFT_DIRECTION;
      return (await import('./draw-photo.ts')).drawPhoto(path, { area, isOnLeftWall });
    },
  };
};

const createGroupFinders = (
  composeGroupBadge: PictureSources['composeGroupBadge'],
): Readonly<Record<string, PictureFinder>> => ({
  furniture_guild_customized: ({ groupLook }, art) => {
    if (!art.hasGroupBadge || !groupLook) return undefined;
    return { name: groupLook.badge, load: async () => readTile(await composeGroupBadge(groupLook.badge)) };
  },
  furniture_guild_isometric_badge: ({ groupLook, rotation }, art) => {
    const area = findPictureArea(art, rotation);
    if (!groupLook || !area) return undefined;
    const isFacingLeft = chooseDirection(art, rotation) === LEFT_DIRECTION;
    return {
      name: [groupLook.badge, art.name, isFacingLeft].join(),
      load: async () => {
        const [{ drawForumBadge }, badge] = await Promise.all([
          import('./draw-forum-badge.ts'),
          composeGroupBadge(groupLook.badge),
        ]);
        return drawForumBadge(badge, { area, isFacingLeft });
      },
    };
  },
});

export class FurniturePictures {
  readonly #pictures = new RecentArt<Promise<LayerPicture | undefined>>();
  #billboards = new BillboardPictures();
  readonly #finders: Readonly<Record<string, PictureFinder>>;

  constructor({ composeGroupBadge, loadFigure, locateBadge, locateIcon }: PictureSources) {
    this.#finders = {
      ...createGroupFinders(composeGroupBadge),
      furniture_badge_display: (furniture, { purpose }) => {
        const resolution = purpose === 'resolution' ? readResolution(furniture) : undefined;
        if (resolution && resolution.stage !== 'achieved') return undefined;
        const { badgeCode } = resolution ?? readBadgeDisplay(furniture);
        if (badgeCode === '') return undefined;
        const url = locateBadge(badgeCode);
        return { name: url, load: () => loadPlainPicture(url) };
      },
      furniture_mannequin: (furniture, art) => {
        const { clothes } = readMannequin(furniture);
        if (clothes === '') return undefined;
        const direction = chooseDirection(art, furniture.rotation);
        return {
          name: [clothes, direction].join(),
          load: async () => {
            const image = (await loadFigure(dressMannequin(clothes))).drawFullFigure(direction);
            return image && readTile(image);
          },
        };
      },
      furniture_furnichest: (furniture) => {
        const types = listFloatingFurniture(furniture);
        if (types.length === 0) return undefined;
        return {
          name: types.map(({ kind, typeId }) => `${kind}${typeId}`).join(),
          load: async () => {
            const icons = await Promise.all(types.map(async (type) => loadTiles(await locateIcon(type))));
            return { width: 0, height: 0, tiles: icons.flat() };
          },
        };
      },
      furniture_external_image: findPhoto,
    };
  }

  readonly load: PictureLoader = (art, furniture) => {
    if (BILLBOARDS.has(art.visualization)) return this.#billboards.find(furniture);
    const request = this.#finders[art.visualization]?.(furniture, art);
    if (!request) return undefined;
    return this.#pictures.find(request.name, async (forget) => {
      try {
        return await request.load();
      } catch {
        forget();
        return undefined;
      }
    });
  };

  readonly forget = (furnitureId: number): void => this.#billboards.forget(furnitureId);

  leaveRoom(): void {
    this.#pictures.leaveRoom();
    this.#billboards = new BillboardPictures();
  }
}
