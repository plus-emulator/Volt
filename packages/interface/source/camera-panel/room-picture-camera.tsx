import { ROOM_PICTURE_SIZE } from '@volt/world';
import { createSignal, onCleanup, onSettled } from 'solid-js';
import type { CameraControls } from '../camera-controls.ts';
import { Panel } from '../panel/panel.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import styles from './camera-panel.module.css';
import { followCameraNotice } from './follow-camera-notice.ts';

interface RoomPictureCameraProps {
  readonly controls: CameraControls;
  readonly onClose: () => void;
}

export const RoomPictureCamera = (props: RoomPictureCameraProps) => {
  const { camera, viewfinder } = props.controls;
  let frame: HTMLElement | undefined;
  const [isTaken, setIsTaken] = createSignal(false);
  const notice = followCameraNotice(camera);
  const frameSize = () => `${ROOM_PICTURE_SIZE * viewfinder.pixelSize()}px`;
  const capture = (): void => {
    if (!frame) return;
    setIsTaken(true);
    viewfinder.saveRoomPicture(frame);
  };
  onCleanup(
    camera.subscribe((change) => {
      if (change.kind === 'roomPictureSaved') props.onClose();
      if (change.kind === 'refused') setIsTaken(false);
    }),
  );
  onSettled(() => {
    if (frame) viewfinder.open(frame);
  });
  return (
    <Panel title="Thumbnail" isSeeThrough onClose={props.onClose}>
      <div class={styles['thumbnail']}>
        <div class={styles['window']}>
          <div
            ref={(element) => {
              frame = element;
            }}
            class={styles['opening']}
            style={{ 'inline-size': frameSize(), 'block-size': frameSize() }}
          />
        </div>
        <div class={styles['choices']}>
          <PushButton isDisabled={isTaken()} onPress={props.onClose}>
            Cancel
          </PushButton>
          <PushButton isMainAction isDisabled={isTaken()} onPress={capture}>
            Capture
          </PushButton>
        </div>
        <output>{notice()}</output>
      </div>
    </Panel>
  );
};
