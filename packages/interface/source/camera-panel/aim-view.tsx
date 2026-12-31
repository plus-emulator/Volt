import type { CameraPhoto } from '@volt/world';
import { onSettled, Show } from 'solid-js';
import type { CameraControls } from '../camera-controls.ts';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './aim-window.module.css';
import { PhotoAction } from './photo-action.tsx';

interface ViewedShotProps {
  readonly shot: CameraPhoto;
  readonly onEdit: (shot: CameraPhoto) => void;
}

interface AimViewProps {
  readonly controls: CameraControls;
  readonly shot: CameraPhoto | undefined;
  readonly flashCount: number;
  readonly onFrame: (frame: HTMLElement) => void;
  readonly onEdit: (shot: CameraPhoto) => void;
}

const ViewedShot = (props: ViewedShotProps) => {
  const readText = useWindowTexts();
  return (
    <div class={styles['viewed']}>
      <img src={props.shot.path} alt="" />
      <div class={styles['edit']} title={readText('camera.editor.button.tooltip')}>
        <PhotoAction onPress={() => props.onEdit(props.shot)}>{readText('camera.editor.button.text')}</PhotoAction>
      </div>
    </div>
  );
};

export const AimView = (props: AimViewProps) => {
  const { viewfinder } = props.controls;
  let frame: HTMLElement | undefined;
  onSettled(() => {
    if (!frame) return;
    props.onFrame(frame);
    viewfinder.open(frame);
  });
  return (
    <div
      ref={(element) => {
        frame = element;
      }}
      class={styles['view']}
    >
      <Show when={props.flashCount} keyed>
        {(_flash) => <span class={styles['flash']} />}
      </Show>
      <Show when={props.shot}>{(shot) => <ViewedShot shot={shot()} onEdit={props.onEdit} />}</Show>
    </div>
  );
};
