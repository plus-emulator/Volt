import { ROOM_PICTURE_SIZE } from '@volt/world';
import { onSettled, Show } from 'solid-js';
import type { CameraControls } from '../camera-controls.ts';
import { Panel } from '../panel/panel.tsx';
import type { WindowRules } from '../panel/window-rules.ts';
import { loadPanelArt } from '../panel-art.ts';
import { PushButton } from '../push-button/push-button.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import { PlainAlert } from '../plain-alert/plain-alert.tsx';
import styles from './room-picture-camera.module.css';
import { followRoomPictureCapture } from './follow-room-picture-capture.ts';

const THUMBNAIL_CAMERA_RULES: WindowRules = { size: [148, 217] };

const LIMIT_REACHED = 'You took too many pictures. Wait a moment before the next one.';
const NOT_SAVED = 'The hotel did not save this picture.';

interface RoomPictureCameraProps {
  readonly controls: CameraControls;
  readonly onClose: () => void;
}

export const RoomPictureCamera = (props: RoomPictureCameraProps) => {
  loadPanelArt('camera');
  const readText = useWindowTexts();
  const { camera, viewfinder } = props.controls;
  let frame: HTMLElement | undefined;
  const capture = followRoomPictureCapture(camera, () => props.onClose());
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
    <Panel title={readText('navigator.thumbnail.camera.title')} rules={THUMBNAIL_CAMERA_RULES} onClose={props.onClose}>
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
          <PushButton isDisabled={capture.isTaken()} onPress={save}>
            {readText('navigator.thumbnail.camera.title.capture')}
          </PushButton>
        </div>
        <Show when={capture.isRefused()}>
          <PlainAlert
            title={readText('navigator.thumbnail.camera.title')}
            text={capture.isLimitReached() ? LIMIT_REACHED : NOT_SAVED}
            onClose={capture.forgetRefusal}
          />
        </Show>
      </div>
    </Panel>
  );
};
