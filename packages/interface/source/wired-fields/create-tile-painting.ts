import type { Tile } from '@volt/world';
import { type Accessor, createSignal } from 'solid-js';
import { followPointer, type Grip } from '../panel/follow-pointer.ts';
import type { WiredForm } from '../wired-panel/wired-form.ts';
import { isWithin, listLine, listRectangle, locatePointer, markTiles } from './nearby-tiles.ts';

export type TileTool = 'add' | 'remove' | 'reference';

export interface TileNumbers {
  readonly at: number;
  readonly referenceAt: readonly [x: number, y: number];
}

interface Stroke {
  readonly middle: number;
  readonly top: number;
  readonly first: Tile;
  readonly last: Tile;
  readonly rectangleOver: readonly number[] | undefined;
}

const IS_TOUCH = matchMedia('(pointer: coarse)').matches;

export const createTilePainting = (form: WiredForm, radius: Accessor<number>, { at, referenceAt }: TileNumbers) => {
  const [tool, setTool] = createSignal<TileTool>('add');
  let stroke: Stroke | undefined;

  const paint = (tiles: readonly Tile[], numbers = form.settings().numbers): void => {
    const shownTiles = tiles.filter((tile) => isWithin(radius(), tile));
    const reference = shownTiles.at(-1);
    if (!reference) return;
    if (tool() === 'reference') {
      form.writeNumber(referenceAt[0], reference.x);
      form.writeNumber(referenceAt[1], reference.y);
    } else {
      form.change({ numbers: markTiles(numbers, at, { tiles: shownTiles, isChosen: tool() === 'add' }) });
    }
  };

  const locate = ({ clientX, clientY }: PointerEvent, { middle, top }: Pick<Stroke, 'middle' | 'top'>): Tile =>
    locatePointer(radius(), clientX - middle, clientY - top);

  const brush: Grip = {
    hold: (event) => {
      if (event.button !== 0 || !(event.currentTarget instanceof HTMLElement)) return;
      const box = event.currentTarget.getBoundingClientRect();
      const place = { middle: box.left + box.width / 2, top: box.top };
      const first = locate(event, place);
      const isRectangle = event.shiftKey && tool() !== 'reference';
      stroke = { ...place, first, last: first, rectangleOver: isRectangle ? form.settings().numbers : undefined };
      paint([first]);
    },
    drag: (event) => {
      if (!stroke) return;
      const { first, last, rectangleOver } = stroke;
      const next = locate(event, stroke);
      if (next.x === last.x && next.y === last.y) return;
      stroke = { ...stroke, last: next };
      if (rectangleOver) paint(listRectangle(first, next), rectangleOver);
      else paint(listLine(last, next));
    },
    drop: () => {
      stroke = undefined;
    },
  };

  const pointer = followPointer(() => (IS_TOUCH ? undefined : brush));

  return { tool, setTool, paint, pointer };
};
