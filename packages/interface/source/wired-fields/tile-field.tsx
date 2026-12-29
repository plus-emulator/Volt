import { For, onSettled } from 'solid-js';
import type { WiredField } from '../wired-panel/wired-form.ts';
import styles from './wired-fields.module.css';

interface NearbyTile {
  readonly x: number;
  readonly y: number;
  readonly number: number;
}

const RADIUS = 10;
const TILE_COUNT = (2 * RADIUS + 1) ** 2;
const BITS_PER_WORD = 32;

const listSpiral = (): readonly NearbyTile[] => {
  const tiles: NearbyTile[] = [{ x: 0, y: 0, number: 0 }];
  let [x, y, stepX, stepY] = [0, 0, 1, 0];
  for (let leg = 0; tiles.length < TILE_COUNT; leg += 1) {
    const length = Math.min(Math.floor(leg / 2) + 1, TILE_COUNT - tiles.length);
    for (let step = 0; step < length; step += 1) {
      x += stepX;
      y += stepY;
      tiles.push({ x, y, number: tiles.length });
    }
    [stepX, stepY] = [stepY, -stepX];
  }
  return tiles;
};

const TILES = listSpiral().toSorted((first, second) => first.y - second.y || first.x - second.x);

const locateBit = (at: number, { number }: NearbyTile) => ({
  word: at + Math.floor(number / BITS_PER_WORD),
  bit: 1 << (number % BITS_PER_WORD),
});

const scrollToMiddle = (grid: HTMLElement | undefined): void => {
  grid?.scrollTo((grid.scrollWidth - grid.clientWidth) / 2, (grid.scrollHeight - grid.clientHeight) / 2);
};

export const nearbyTiles =
  (at: number): WiredField =>
  (props) => {
    let grid: HTMLElement | undefined;
    const isChosen = (tile: NearbyTile): boolean => {
      const { bit, word } = locateBit(at, tile);
      return (props.form.readNumber(word) & bit) !== 0;
    };
    const toggle = (tile: NearbyTile): void => {
      const { bit, word } = locateBit(at, tile);
      props.form.writeNumber(word, props.form.readNumber(word) ^ bit);
    };
    onSettled(() => scrollToMiddle(grid));
    return (
      <fieldset
        ref={(element) => {
          grid = element;
        }}
        class={styles['tiles']}
        aria-label="Tiles around the middle"
        data-wide
      >
        <For each={TILES}>
          {(tile) => (
            <button
              class={styles['tile']}
              type="button"
              aria-label={`${tile.x}, ${tile.y}`}
              aria-pressed={isChosen(tile) ? 'true' : 'false'}
              data-is-middle={tile.number === 0 ? '' : undefined}
              onClick={() => toggle(tile)}
            />
          )}
        </For>
      </fieldset>
    );
  };
