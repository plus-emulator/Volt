import { createHelpOpener } from '../help-page-opener.ts';
import { type CameraPhoto, PHOTO_SIZE, type PrintOrder } from '@volt/world';
import { createMemo, Loading, Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { followSource } from '../follow-source.ts';
import type { HotelControls } from '../hotel-controls.ts';
import { Panel } from '../panel/panel.tsx';
import type { WindowRules } from '../panel/window-rules.ts';
import { PushButton } from '../push-button/push-button.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import { PlainAlert } from '../plain-alert/plain-alert.tsx';
import { loadPanelArt } from '../panel-art.ts';
import { createPhotoEdit, type PhotoEdit } from './create-photo-edit.ts';
import { DevelopedPhoto } from './developed-photo.tsx';
import { EffectBrowser } from './effect-browser.tsx';
import { loadPicture } from '../load-picture.ts';
import { PhotoAction } from './photo-action.tsx';
import styles from './photo-editor.module.css';
import { savePhoto } from './save-photo.ts';
import { StrengthSlider } from './strength-slider.tsx';

interface PhotoEditorProps {
  readonly shot: CameraPhoto;
  readonly controls: Pick<HotelControls, 'camera' | 'locateImage' | 'openHelpPage' | 'progress'>;
  readonly onOrder: (order: PrintOrder) => void;
  readonly onCancel: () => void;
  readonly onClose: () => void;
}

interface PhotoTableProps {
  readonly photo: HTMLImageElement;
  readonly edit: PhotoEdit;
}

const EDITOR_RULES: WindowRules = { size: [586, 517], place: 'center' };

const PhotoTable = (props: PhotoTableProps) => {
  loadPanelArt('magnifier');
  const readText = useWindowTexts();
  const adjustable = () => {
    const layer = props.edit.chosen();
    return layer?.effect.kind === 'frame' ? undefined : layer;
  };
  const save = (): void =>
    savePhoto({ photo: props.photo, layers: props.edit.layers(), isZoomed: props.edit.isZoomed() });
  return (
    <>
      <div class={styles['photo']}>
        <DevelopedPhoto
          photo={props.photo}
          layers={props.edit.layers()}
          isZoomed={props.edit.isZoomed()}
          size={PHOTO_SIZE}
        />
        <Show when={adjustable()}>
          {(layer) => <StrengthSlider layer={layer()} onChange={props.edit.changeStrength} />}
        </Show>
      </div>
      <div class={styles['tools']}>
        <button type="button" onClick={save}>
          <ArtIcon name="photo-save" title="" />
          <span>{readText('floor.plan.editor.save')}</span>
        </button>
        <button type="button" aria-pressed={props.edit.isZoomed() ? 'true' : 'false'} onClick={props.edit.toggleZoom}>
          <ArtIcon name="magnifier" title="" />
          <span>{readText('room.zoom.button.text')}</span>
        </button>
      </div>
    </>
  );
};

export const PhotoEditor = (props: PhotoEditorProps) => {
  const readText = useWindowTexts();
  const edit = createPhotoEdit();
  const photo = createMemo(() => loadPicture(props.shot.path));
  const isBusy = followSource(props.controls.camera.camera, ({ awaitedRequest }) => awaitedRequest !== undefined);
  const order = (): void =>
    props.onOrder({
      shotId: props.shot.id,
      effects: edit.layers().map(({ effect, strength }) => ({ name: effect.name, strength })),
      isZoomed: edit.isZoomed(),
    });
  return (
    <Panel
      title={readText('camera.editor.button.text')}
      frame="gray"
      rules={EDITOR_RULES}
      onHelp={createHelpOpener(props.controls, 'camera')}
      onClose={props.onClose}
    >
      <div class={styles['editor']}>
        <Loading>
          <Show when={photo()} keyed fallback={<p>The hotel no longer has this picture.</p>}>
            {(picture) => (
              <>
                <EffectBrowser controls={props.controls} photo={picture} edit={edit} />
                <PhotoTable photo={picture} edit={edit} />
              </>
            )}
          </Show>
        </Loading>
        <div class={styles['commands']}>
          <PushButton onPress={props.onCancel}>{readText('catalog.purchase_confirmation.cancel')}</PushButton>
          <PhotoAction isDisabled={isBusy()} onPress={order}>
            {readText('camera.preview.button.text')}
          </PhotoAction>
        </div>
        <Show when={edit.isCrowded()}>
          <PlainAlert text="A photo holds 8 effects." onClose={edit.forgetCrowding} />
        </Show>
      </div>
    </Panel>
  );
};
