import { ArtIcon } from '../art-icon/art-icon.tsx';
import type { RoomZoom } from '../room-view.ts';
import { useFirstRoomTexts } from '../first-room-texts.ts';
import styles from './room-tools.module.css';

export const ZoomRow = (props: { readonly zoom: RoomZoom }) => {
  const readText = useFirstRoomTexts();
  return (
    <div class={styles['zoom']} data-part="zoom">
      {readText('room.zoom.text').replace('%zoom_level%', String(props.zoom.level()))}
      <button
        class={styles['step']}
        data-part="step"
        type="button"
        title={readText('room.zoom.zoom_in.tooltip')}
        disabled={!props.zoom.canChange(1)}
        onClick={() => props.zoom.change(1)}
      >
        <ArtIcon name="zoom-in" title="+" />
      </button>
      <button
        class={styles['step']}
        data-part="step"
        type="button"
        title={readText('room.zoom.zoom_out.tooltip')}
        disabled={!props.zoom.canChange(-1)}
        onClick={() => props.zoom.change(-1)}
      >
        <ArtIcon name="zoom-out" title="−" />
      </button>
    </div>
  );
};
