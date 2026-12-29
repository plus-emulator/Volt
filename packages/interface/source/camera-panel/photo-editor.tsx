import type { CameraPhoto } from '@volt/world';
import { createMemo, Loading, Show } from 'solid-js';
import { ButtonRow } from '../button-row/button-row.tsx';
import type { CameraControls } from '../camera-controls.ts';
import { followSource } from '../follow-source.ts';
import { PushButton } from '../push-button/push-button.tsx';
import styles from './camera-panel.module.css';
import { createPhotoEdit } from './create-photo-edit.ts';
import { EditorTable } from './editor-table.tsx';
import { followCameraNotice } from './follow-camera-notice.ts';
import { loadPicture } from './load-picture.ts';

interface PhotoEditorProps {
  readonly shot: CameraPhoto;
  readonly controls: CameraControls;
  readonly onBack: () => void;
}

export const PhotoEditor = (props: PhotoEditorProps) => {
  const { camera, commands } = props.controls;
  const edit = createPhotoEdit();
  const photo = createMemo(() => loadPicture(props.shot.path));
  const isBusy = followSource(camera, ({ awaitedRequest }) => awaitedRequest !== undefined);
  const notice = followCameraNotice(camera);
  const discard = (): void => {
    commands.discardShot(props.shot.id);
    props.onBack();
  };
  const finish = (): void =>
    commands.orderPrint({
      shotId: props.shot.id,
      effects: edit.layers().map(({ effect, strength }) => ({ name: effect.name, strength })),
      isZoomed: edit.isZoomed(),
    });
  return (
    <div class={styles['page']}>
      <Loading fallback={<p>Loading your photo…</p>}>
        <Show when={photo()} keyed fallback={<p>The hotel no longer has this picture.</p>}>
          {(picture) => <EditorTable photo={picture} edit={edit} controls={props.controls} />}
        </Show>
      </Loading>
      <output>{notice() || (edit.isFull() ? 'A photo holds 8 effects.' : '')}</output>
      <ButtonRow>
        <PushButton onPress={props.onBack}>Back</PushButton>
        <PushButton isDisabled={isBusy()} onPress={discard}>
          Delete photo
        </PushButton>
        <PushButton isMainAction isDisabled={isBusy()} onPress={finish}>
          Finish photo
        </PushButton>
      </ButtonRow>
    </div>
  );
};
