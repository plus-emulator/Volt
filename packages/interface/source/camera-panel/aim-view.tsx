import { type CameraPhoto, PHOTO_SIZE } from '@volt/world';
import { Show } from 'solid-js';
import type { CameraControls } from '../camera-controls.ts';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './aim-window.module.css';
import { PhotoAction } from './photo-action.tsx';
import { ViewfinderPicture } from './viewfinder-picture.tsx';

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

export const AimView = (props: AimViewProps) => (
  <div class={styles['view']}>
    <ViewfinderPicture
      class={styles['picture']}
      size={PHOTO_SIZE}
      viewfinder={props.controls.viewfinder}
      onFrame={props.onFrame}
    />
    <Show when={props.flashCount} keyed>
      {(_flash) => <span class={styles['flash']} />}
    </Show>
    <Show when={props.shot}>{(shot) => <ViewedShot shot={shot()} onEdit={props.onEdit} />}</Show>
  </div>
);
