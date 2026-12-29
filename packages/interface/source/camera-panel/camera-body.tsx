import { Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { SelectField, type SelectOption } from '../select-field/select-field.tsx';
import styles from './camera-panel.module.css';

export type Purpose = 'photo' | 'roomPicture';

interface CameraBodyProps {
  readonly purpose: Purpose;
  readonly isOwner: boolean;
  readonly task: string;
  readonly canCapture: boolean;
  readonly frameSize: string;
  readonly onFrame: (frame: HTMLElement) => void;
  readonly onCapture: () => void;
  readonly onChoosePurpose: (purpose: Purpose) => void;
}

const PURPOSES: readonly SelectOption<Purpose>[] = [
  { value: 'photo', title: 'Photo' },
  { value: 'roomPicture', title: 'Room picture' },
];

export const CameraBody = (props: CameraBodyProps) => (
  <div class={styles['body']}>
    <div class={styles['viewfinder']}>
      <div
        ref={(frame) => props.onFrame(frame)}
        class={[styles['frame'], (props.purpose === 'photo' || !props.isOwner) && styles['photo']]}
        style={{ 'inline-size': props.frameSize, 'block-size': props.frameSize }}
      />
    </div>
    <button
      class={styles['shutter']}
      type="button"
      title={props.task}
      disabled={!props.canCapture}
      onClick={() => props.onCapture()}
    >
      <ArtIcon name="shutter" title={props.task} />
    </button>
    <Show when={props.isOwner}>
      <div class={styles['purpose']}>
        <SelectField
          title="What to take"
          isTitleHidden
          options={PURPOSES}
          value={props.purpose}
          onChange={(purpose) => props.onChoosePurpose(purpose)}
        />
      </div>
    </Show>
  </div>
);
