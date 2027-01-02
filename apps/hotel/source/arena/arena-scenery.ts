import type { Point } from '@volt/scene';
import { projectPosition } from '@volt/scene';
import type { ArenaFurniture } from '@volt/world';
import { isFullWebAddress } from '../hotel-files/web-address.ts';
import { ARENA_ZOOM } from './arena-zoom.ts';

export const SCENERY_CLASS = 'ads_background';
const IMAGE_FOLDER = '/c_images/';
const HALF_SIZE_MARK = 'noscale';

export interface ArenaScenery {
  readonly element: HTMLImageElement;
  readonly follow: (roomShift: Point) => void;
}

const locateImage = (path: string, imageUrl: string): string | undefined => {
  if (path.startsWith(IMAGE_FOLDER)) return `${imageUrl}/${path.slice(IMAGE_FOLDER.length)}`;
  return isFullWebAddress(path) ? path : undefined;
};

export const createArenaScenery = (
  furniture: readonly ArenaFurniture[],
  imageUrl: string,
): ArenaScenery | undefined => {
  const anchor = furniture.find(({ className }) => className === SCENERY_CLASS);
  const path = anchor?.properties.get('imageUrl') ?? '';
  const address = locateImage(path, imageUrl);
  if (!anchor || !address) return undefined;
  const element = new Image();
  const corner = projectPosition({ x: anchor.x, y: anchor.y, z: 0 });
  const left = (corner.x + Number(anchor.properties.get('offsetX'))) * ARENA_ZOOM;
  const bottom = (corner.y + Number(anchor.properties.get('offsetY'))) * ARENA_ZOOM;
  const zoom = path.includes(HALF_SIZE_MARK) ? 1 : ARENA_ZOOM;
  element.src = address;
  element.alt = '';
  element.style.position = 'absolute';
  element.style.zoom = String(zoom);
  return {
    element,
    follow: ({ x, y }) => {
      element.style.translate = `${(x + left) / zoom}px calc(${(y + bottom) / zoom}px - 100%)`;
    },
  };
};
