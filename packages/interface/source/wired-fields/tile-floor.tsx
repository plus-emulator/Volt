import type { Tile } from '@volt/world';
import { For, onSettled, Show } from 'solid-js';
import type { followPointer } from '../panel/follow-pointer.ts';
import { scrollToMiddle } from '../scroll-to-middle.ts';
import { isWithin, listEdges, listTiles, type NearbyTile } from './nearby-tiles.ts';
import styles from './tile-field.module.css';

interface TileFloorProps {
  readonly title: string;
  readonly radius: number;
  readonly reference: Tile;
  readonly pointer: ReturnType<typeof followPointer>;
  readonly isChosen: (tile: NearbyTile) => boolean;
  readonly onPress: (tile: Tile) => void;
}

export const TileFloor = (props: TileFloorProps) => {
  let grid: HTMLElement | undefined;
  const place = ({ x, y }: Tile) => ({ '--x': x + props.radius, '--y': y + props.radius });
  onSettled(() => scrollToMiddle(grid));
  return (
    <div class={styles['field']}>
      <fieldset
        ref={(element) => {
          grid = element;
        }}
        class={styles['floor']}
        style={{ '--edge': 2 * props.radius + 1 }}
        aria-label={props.title}
        onPointerDown={props.pointer.onPointerDown}
        onPointerMove={props.pointer.onPointerMove}
        onLostPointerCapture={props.pointer.onLostPointerCapture}
      >
        <For each={listTiles(props.radius)} keyed={({ number }) => number}>
          {(tile) => (
            <button
              class={styles['tile']}
              type="button"
              style={place(tile())}
              aria-label={`${tile().x}, ${tile().y}`}
              aria-pressed={props.isChosen(tile()) ? 'true' : 'false'}
              onClick={() => props.onPress(tile())}
            />
          )}
        </For>
        <Show when={isWithin(props.radius, props.reference)}>
          <span class={styles['reference']} style={place(props.reference)} />
        </Show>
        <For each={listEdges(props.radius)}>
          {({ side, ...edge }) => (
            <span
              class={styles['edge']}
              style={{ ...place(edge), '--side': `var(--icon-tiles-${side})` }}
              aria-hidden="true"
            />
          )}
        </For>
      </fieldset>
    </div>
  );
};
