import type { Point } from '@volt/scene';
import { projectPosition } from '@volt/scene';
import type { ArenaFurniture } from '@volt/world';
import { ARENA_ZOOM } from './arena-zoom.ts';

export const BACKDROP_CLASS = 'ads_background';
const IMAGE_FOLDER = '/c_images/';
const HALF_SIZE_MARK = 'noscale';

export interface ArenaBackdrop {
  readonly element: HTMLImageElement;
  readonly follow: (cameraShift: Point) => void;
}

const locateImage = (path: string, imageUrl: string): string =>
  path.startsWith(IMAGE_FOLDER) ? `${imageUrl}/${path.slice(IMAGE_FOLDER.length)}` : path;

export const createArenaBackdrop = (
  furniture: readonly ArenaFurniture[],
  imageUrl: string,
): ArenaBackdrop | undefined => {
  const anchor = furniture.find(({ className }) => className === BACKDROP_CLASS);
  const path = anchor?.properties.get('imageUrl');
  if (!anchor || !path) return undefined;
  const element = new Image();
  const corner = projectPosition({ x: anchor.x, y: anchor.y, z: 0 });
  const left = (corner.x + Number(anchor.properties.get('offsetX'))) * ARENA_ZOOM;
  const bottom = (corner.y + Number(anchor.properties.get('offsetY'))) * ARENA_ZOOM;
  const zoom = path.includes(HALF_SIZE_MARK) ? 1 : ARENA_ZOOM;
  element.src = locateImage(path, imageUrl);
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
