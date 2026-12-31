import { createMemo, createSignal, untrack } from 'solid-js';
import type { WiredField } from '../wired-panel/wired-form.ts';
import { createTilePainting, type TileNumbers } from './create-tile-painting.ts';
import { hasFarTile, isTileChosen, LARGE_RADIUS, SMALL_RADIUS } from './nearby-tiles.ts';
import styles from './tile-field.module.css';
import { TileFloor } from './tile-floor.tsx';
import { TileTools } from './tile-tools.tsx';

const LARGE_WIDTH = 1.7;

const [isLargeUsual, setIsLargeUsual] = createSignal(false);

export const nearbyTiles =
  (numbers: TileNumbers): WiredField =>
  (props) => {
    const form = untrack(() => props.form);
    const [referenceX, referenceY] = numbers.referenceAt;
    const hasFar = createMemo(() => hasFarTile(form.settings().numbers, numbers.at));
    const isLarge = () => form.width() === LARGE_WIDTH;
    const resize = (hasLargeSize: boolean) => form.setWidth(hasLargeSize ? LARGE_WIDTH : 1);
    untrack(() => resize(isLargeUsual() || hasFar()));
    const radius = () => (isLarge() ? LARGE_RADIUS : SMALL_RADIUS);
    const painting = createTilePainting(form, radius, numbers);
    const toggleSize = (): void => {
      setIsLargeUsual(!isLarge());
      resize(!isLarge());
    };
    return (
      <div class={styles['tiles']}>
        <TileTools
          chosenTool={painting.tool()}
          isLarge={isLarge()}
          canResize={!hasFar()}
          onChoose={painting.setTool}
          onResize={toggleSize}
        />
        <TileFloor
          title={form.text('wiredfurni.params.neighborhood_selection')}
          radius={radius()}
          reference={{ x: form.readNumber(referenceX), y: form.readNumber(referenceY) }}
          pointer={painting.pointer}
          isChosen={(tile) => isTileChosen(form.settings().numbers, numbers.at, tile)}
          onPress={(tile) => painting.paint([tile])}
        />
      </div>
    );
  };
