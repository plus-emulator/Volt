import { ROOM_PICTURE_SIZE } from '@volt/world';
import { onSettled, Show } from 'solid-js';
import type { CameraControls } from '../camera-controls.ts';
import { ModalCard } from '../modal-card/modal-card.tsx';
import { Panel } from '../panel/panel.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './camera-panel.module.css';
import { followCameraNotice } from './follow-camera-notice.ts';
import { followRoomPictureCapture } from './follow-room-picture-capture.ts';

interface RoomPictureCameraProps {
  readonly controls: CameraControls;
  readonly onClose: () => void;
}

export const RoomPictureCamera = (props: RoomPictureCameraProps) => {
  const readText = useWindowTexts();
  const { camera, viewfinder } = props.controls;
  let frame: HTMLElement | undefined;
  const capture = followRoomPictureCapture(camera, () => props.onClose());
  const notice = followCameraNotice(camera);
  const frameSize = () => `${ROOM_PICTURE_SIZE * viewfinder.pixelSize()}px`;
  const save = (): void => {
    if (!frame) return;
    capture.take();
    viewfinder.saveRoomPicture(frame);
  };
  onSettled(() => {
    if (frame) viewfinder.open(frame);
  });
  return (
    <Panel title={readText('navigator.thumbnail.camera.title')} onClose={props.onClose}>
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
          <PushButton isDisabled={capture.isTaken()} onPress={props.onClose}>
            {readText('navigator.thumbnail.camera.title.cancel')}
          </PushButton>
          <PushButton isMainAction isDisabled={capture.isTaken()} onPress={save}>
            {readText('navigator.thumbnail.camera.title.capture')}
          </PushButton>
        </div>
        <Show when={capture.isRefused()}>
          <ModalCard
            look="alert"
            title={readText('navigator.thumbnail.camera.title')}
            text={notice()}
            onClose={capture.forgetRefusal}
          >
            {(close) => <PushButton onPress={close}>OK</PushButton>}
          </ModalCard>
        </Show>
      </div>
    </Panel>
  );
};
