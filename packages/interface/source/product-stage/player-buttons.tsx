import { ArtIcon } from '../art-icon/art-icon.tsx';
import { loadPanelArt } from '../panel-art.ts';
import styles from './product-stage.module.css';

interface PlayerButtonsProps {
  readonly onZoom: () => void;
  readonly onPose: () => void;
}

export const PlayerButtons = (props: PlayerButtonsProps) => {
  loadPanelArt('magnifier');
  return (
    <div class={styles['looks']}>
      <button type="button" aria-label="Zoom" onClick={() => props.onZoom()}>
        <ArtIcon name="magnifier" title="" />
      </button>
      <button type="button" aria-label="Change pose" onClick={() => props.onPose()}>
        <ArtIcon name="preview-pose" title="" />
      </button>
    </div>
  );
};
