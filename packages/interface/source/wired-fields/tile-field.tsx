import { createSignal, For, onSettled } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import type { WiredField } from '../wired-panel/wired-form.ts';
import styles from './tile-field.module.css';

interface NearbyTile {
  readonly x: number;
  readonly y: number;
  readonly number: number;
}

const RADIUS = 10;
const SMALL_RADIUS = 5;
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

const listTiles = (radius: number): readonly NearbyTile[] =>
  TILES.filter(({ x, y }) => Math.max(Math.abs(x), Math.abs(y)) <= radius);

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
    const [isLarge, setIsLarge] = createSignal(false);
    const radius = () => (isLarge() ? RADIUS : SMALL_RADIUS);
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
      <div class={styles['tiles']} data-large={isLarge() ? '' : undefined}>
        <button
          class={styles['size']}
          type="button"
          aria-pressed={isLarge() ? 'true' : 'false'}
          aria-label="More tiles"
          onClick={() => setIsLarge(!isLarge())}
        >
          <ArtIcon name={isLarge() ? 'fewer-tiles' : 'more-tiles'} title={isLarge() ? '−' : '+'} />
        </button>
        <fieldset
          ref={(element) => {
            grid = element;
          }}
          class={styles['floor']}
          style={{ '--edge': 2 * radius() + 1 }}
          aria-label={props.form.text('wiredfurni.params.neighborhood_selection')}
        >
          <For each={listTiles(radius())} keyed={({ number }) => number}>
            {(tile) => (
              <button
                class={styles['tile']}
                type="button"
                style={{ '--x': tile().x + radius(), '--y': tile().y + radius() }}
                aria-label={`${tile().x}, ${tile().y}`}
                aria-pressed={isChosen(tile()) ? 'true' : 'false'}
                data-is-middle={tile().number === 0 ? '' : undefined}
                onClick={() => toggle(tile())}
              />
            )}
          </For>
        </fieldset>
      </div>
    );
  };
