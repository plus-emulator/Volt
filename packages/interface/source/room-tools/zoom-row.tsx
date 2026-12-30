import { ArtIcon } from '../art-icon/art-icon.tsx';
import type { RoomZoom } from '../room-view.ts';
import styles from './room-tools.module.css';

export const ZoomRow = (props: { readonly zoom: RoomZoom }) => (
  <div class={styles['zoom']}>
    Zoom level: {props.zoom.level()}
    <button
      class={styles['step']}
      type="button"
      title="Click to zoom in"
      disabled={!props.zoom.canChange(1)}
      onClick={() => props.zoom.change(1)}
    >
      <ArtIcon name="zoom-in" title="+" />
    </button>
    <button
      class={styles['step']}
      type="button"
      title="Click to zoom out"
      disabled={!props.zoom.canChange(-1)}
      onClick={() => props.zoom.change(-1)}
    >
      <ArtIcon name="zoom-out" title="−" />
    </button>
  </div>
);
