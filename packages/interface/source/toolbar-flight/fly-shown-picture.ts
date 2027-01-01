import { type FlightGoal, flyToToolbar } from './fly-to-toolbar.ts';

const copyPicture = (picture: HTMLCanvasElement | HTMLImageElement, width: number): HTMLCanvasElement => {
  const copy = document.createElement('canvas');
  copy.width = width;
  copy.height = Math.round((width * picture.offsetHeight) / picture.offsetWidth);
  copy.getContext('2d')?.drawImage(picture, 0, 0, copy.width, copy.height);
  return copy;
};

export const flyShownPicture = (frame: Element | undefined, goal: FlightGoal, width?: number): void => {
  const picture = frame?.querySelector<HTMLCanvasElement | HTMLImageElement>('canvas, img');
  if (!picture?.offsetWidth) return;
  const { left, top } = picture.getBoundingClientRect();
  void flyToToolbar(copyPicture(picture, width ?? picture.offsetWidth), { x: left, y: top }, goal);
};
