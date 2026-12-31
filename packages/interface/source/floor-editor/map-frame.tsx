import type { Tile } from '@volt/world';
import { createEffect, createSignal, type Element as SolidElement } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import styles from './floor-editor.module.css';

interface MapFrameProps {
  readonly children: SolidElement;
  readonly cursorTile: Tile | undefined;
  readonly tilesPerSide: number;
}

const showTile = (field: HTMLElement, { x, y }: Tile, tilesPerSide: number): void => {
  const place = (position: number, whole: number, shown: number): number =>
    ((position + 0.5) / tilesPerSide) * whole - shown / 2;
  field.scrollTo(place(x, field.scrollWidth, field.clientWidth), place(y, field.scrollHeight, field.clientHeight));
};

export const MapFrame = (props: MapFrameProps) => {
  let field: HTMLDivElement | undefined;
  const [isEnlarged, setIsEnlarged] = createSignal(false);
  createEffect(
    () => ({ canScroll: isEnlarged(), focus: props.cursorTile, side: props.tilesPerSide }),
    ({ canScroll, focus, side }) => {
      if (field && canScroll) showTile(field, focus ?? { x: side / 2, y: side / 2 }, side);
    },
  );
  return (
    <div class={styles['frame']}>
      <div
        ref={(element) => {
          field = element;
        }}
        class={styles['field']}
        data-enlarged={isEnlarged() ? '' : undefined}
      >
        {props.children}
      </div>
      <button
        class={styles['zoom']}
        type="button"
        title={isEnlarged() ? 'Show the whole floor' : 'Enlarge the floor'}
        aria-pressed={isEnlarged() ? 'true' : 'false'}
        onClick={() => setIsEnlarged((isLarge) => !isLarge)}
      >
        <ArtIcon name="magnifier" title="" />
      </button>
    </div>
  );
};
