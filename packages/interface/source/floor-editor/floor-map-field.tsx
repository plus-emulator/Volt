import { createSignal, createUniqueId, Show, untrack } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { HiddenText } from '../hidden-text/hidden-text.tsx';
import type { Layer } from '../variable-pictures/layers.ts';
import type { FloorDraft } from './create-floor-draft.ts';
import { createTileCursor } from './create-tile-cursor.ts';
import { describeTile } from './describe-tile.ts';
import { FloorMap } from './floor-map.tsx';
import styles from './floor-map.module.css';
import type { Zoom } from './map-geometry.ts';
import type { ShownFloor } from './map-painter.ts';
import { MarkedArea } from './marked-area.tsx';

interface FloorMapFieldProps {
  readonly floor: FloorDraft;
  readonly sheet: Layer | undefined;
}

export const FloorMapField = (props: FloorMapFieldProps) => {
  const hintId = createUniqueId();
  const [hasCursor, setHasCursor] = createSignal(false);
  const [zoom, setZoom] = createSignal<Zoom>(1);
  const cursor = createTileCursor(untrack(() => props.floor));
  const shown = (): ShownFloor => {
    const { entryTile, plan } = props.floor.draft();
    return { plan, entryTile, occupiedKeys: props.floor.occupiedKeys(), zoom: zoom() };
  };

  return (
    <div class={styles['frame']}>
      <FloorMap floor={props.floor} shown={shown()} sheet={props.sheet} zoom={zoom()}>
        <Show when={hasCursor()}>
          <MarkedArea area={cursor.area()} floorLength={shown().plan.length} zoom={zoom()} />
        </Show>
      </FloorMap>
      <input
        class={styles['cursor']}
        type="range"
        aria-label="Tile of the floor"
        aria-describedby={hintId}
        aria-valuetext={describeTile(shown(), cursor.tile(), cursor.area())}
        min={0}
        max={cursor.tileCount() - 1}
        value={cursor.tileNumber()}
        onInput={({ currentTarget: { valueAsNumber } }) => cursor.place(valueAsNumber)}
        onFocus={() => setHasCursor(true)}
        onBlur={() => setHasCursor(false)}
        onKeyDown={cursor.takeKey}
      />
      <span id={hintId}>
        <HiddenText>
          Press a tile or drag to use the brush. Hold Shift to drag over an area, or to take the height of the tile you
          press. With a keyboard, move with the arrow keys, hold Shift to mark an area and press Space. The keys plus
          and minus change the height of the brush. A dull tile holds furniture and keeps its height.
        </HiddenText>
      </span>
      <button
        class={styles['zoom']}
        type="button"
        title={zoom() === 1 ? 'Enlarge the floor' : 'Shrink the floor'}
        aria-pressed={zoom() === 2 ? 'true' : 'false'}
        onClick={() => setZoom((shownZoom) => (shownZoom === 1 ? 2 : 1))}
      >
        <ArtIcon name="magnifier" title="" />
      </button>
    </div>
  );
};
