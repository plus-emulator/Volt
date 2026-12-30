import type { CameraPhoto } from '@volt/world';
import { For } from 'solid-js';
import { IconCell } from '../icon-cell/icon-cell.tsx';
import styles from './camera-panel.module.css';

interface ShotRollProps {
  readonly shots: readonly CameraPhoto[];
  readonly onChoose: (shot: CameraPhoto) => void;
}

export const ShotRoll = (props: ShotRollProps) => (
  <ul class={styles['roll']}>
    <For each={props.shots}>
      {(shot, position) => (
        <li>
          <IconCell
            title="Edit this photo"
            label={`Edit photo ${position() + 1}`}
            iconUrl={shot.path}
            isSelected={false}
            onSelect={() => props.onChoose(shot)}
          />
        </li>
      )}
    </For>
  </ul>
);
