import { ArtIcon } from '../art-icon/art-icon.tsx';
import styles from './camera-panel.module.css';

interface CameraBodyProps {
  readonly canCapture: boolean;
  readonly frameSize: string;
  readonly onFrame: (frame: HTMLElement) => void;
  readonly onCapture: () => void;
}

const TASK = 'Take photo';

export const CameraBody = (props: CameraBodyProps) => (
  <div class={styles['body']}>
    <div class={styles['viewfinder']}>
      <div
        ref={(frame) => props.onFrame(frame)}
        class={[styles['frame'], styles['photo']]}
        style={{ 'inline-size': props.frameSize, 'block-size': props.frameSize }}
      />
    </div>
    <button
      class={styles['shutter']}
      type="button"
      title={TASK}
      disabled={!props.canCapture}
      onClick={() => props.onCapture()}
    >
      <ArtIcon name="shutter" title={TASK} />
    </button>
  </div>
);
