import {
  BARE_BODY,
  chooseDirection,
  type FigureArt,
  findPictureArea,
  type FurnitureArt,
  type LayerPicture,
  type PictureLoader,
} from '@volt/scene';
import {
  findThumbnailPath,
  type FloorFurniture,
  type FurnitureType,
  listFloatingFurniture,
  readBadgeDisplay,
  readBillboard,
  readMannequin,
  readPhoto,
} from '@volt/world';
import { cutPicture, loadImage } from './cut-picture.ts';
import { RecentArt } from './recent-art.ts';

interface PictureSources {
  readonly locateBadge: (code: string) => string;
  readonly locateIcon: (type: FurnitureType) => Promise<string>;
  readonly loadFigure: (figure: string) => Promise<FigureArt>;
}

interface PictureRequest {
  readonly name: string;
  readonly load: () => Promise<LayerPicture | undefined>;
}

type PictureFinder = (furniture: FloorFurniture, art: FurnitureArt) => PictureRequest | undefined;

const PHOTO_BORDER = 20;
const WALL_SLOPE = 0.5;
const LEFT_WALL_DIRECTION = 2;

const loadPlainPicture = async (url: string): Promise<LayerPicture | undefined> => {
  const image = await loadImage(url);
  return cutPicture(image, (context) => context.drawImage(image, 0, 0));
};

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
      const image = await loadImage(path);
      const framedWidth = image.width + 2 * PHOTO_BORDER;
      const framedHeight = image.height + 2 * PHOTO_BORDER;
      const scale = Math.min(area.width / framedWidth, area.height / framedHeight);
      const width = Math.ceil(framedWidth * scale);
      const rise = width * WALL_SLOPE;
      const isOnLeftWall = chooseDirection(art, rotation) === LEFT_WALL_DIRECTION;
      const slope = isOnLeftWall ? -WALL_SLOPE : WALL_SLOPE;
      return cutPicture({ width, height: Math.ceil(framedHeight * scale + rise) }, (context) => {
        context.setTransform(scale, slope * scale, 0, scale, 0, isOnLeftWall ? rise : 0);
        context.fillRect(0, 0, framedWidth, framedHeight);
        context.drawImage(image, PHOTO_BORDER, PHOTO_BORDER);
      });
    },
  };
};

const findBillboard: PictureFinder = (furniture) => {
  const { imageUrl, isMirrored, isUpsideDown, scale } = readBillboard(furniture);
  if (imageUrl === '') return undefined;
  const url = imageUrl.replace(/^http:/, 'https:');
  return {
    name: [url, isMirrored, isUpsideDown, scale].join(),
    load: async () => {
      const image = await loadImage(url);
      const width = Math.round(image.width * scale);
      const height = Math.round(image.height * scale);
      return cutPicture({ width, height }, (context) => {
        context.translate(isMirrored ? width : 0, isUpsideDown ? height : 0);
        context.scale(isMirrored ? -scale : scale, isUpsideDown ? -scale : scale);
        context.drawImage(image, 0, 0);
      });
    },
  };
};

export class FurniturePictures {
  readonly #pictures = new RecentArt<Promise<LayerPicture | undefined>>();
  readonly #finders: Readonly<Record<string, PictureFinder>>;

  constructor({ loadFigure, locateBadge, locateIcon }: PictureSources) {
    this.#finders = {
      furniture_badge_display: (furniture) => {
        const { badgeCode } = readBadgeDisplay(furniture);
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
            const image = (await loadFigure(`${clothes}.${BARE_BODY}`)).drawFullFigure(direction);
            if (!image) return undefined;
            const { frame, offsetX, offsetY } = image;
            return { width: frame.width, height: frame.height, tiles: [{ frame, x: offsetX, y: offsetY }] };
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
      furniture_bb: findBillboard,
      furniture_bg: findBillboard,
    };
  }

  readonly load: PictureLoader = (art, furniture) => {
    const request = this.#finders[art.visualization]?.(furniture, art);
    return request && this.#pictures.find(request.name, () => request.load().catch(() => undefined));
  };

  leaveRoom(): void {
    this.#pictures.leaveRoom();
  }
}
