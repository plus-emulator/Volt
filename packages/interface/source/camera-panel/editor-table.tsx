import { Show } from 'solid-js';
import type { CameraControls } from '../camera-controls.ts';
import { CheckField } from '../check-field/check-field.tsx';
import styles from './camera-panel.module.css';
import type { PhotoEdit } from './create-photo-edit.ts';
import { DevelopedPhoto } from './developed-photo.tsx';
import { EffectBrowser } from './effect-browser.tsx';
import { StrengthField } from './strength-field.tsx';

interface EditorTableProps {
  readonly photo: HTMLImageElement;
  readonly edit: PhotoEdit;
  readonly controls: CameraControls;
}

const PREVIEW_SIZE = 320;

export const EditorTable = (props: EditorTableProps) => (
  <div class={styles['columns']}>
    <div class={styles['preview']}>
      <DevelopedPhoto
        photo={props.photo}
        layers={props.edit.layers()}
        isZoomed={props.edit.isZoomed()}
        size={PREVIEW_SIZE}
      />
      <CheckField title="Zoom in" isChecked={props.edit.isZoomed()} onChange={props.edit.changeZoom} />
    </div>
    <div class={styles['tools']}>
      <EffectBrowser
        controls={props.controls}
        photo={props.photo}
        layers={props.edit.layers()}
        onSelect={props.edit.choose}
      />
      <Show when={props.edit.chosen()}>
        {(layer) => <StrengthField layer={layer()} onChange={props.edit.changeStrength} onRemove={props.edit.remove} />}
      </Show>
    </div>
  </div>
);
