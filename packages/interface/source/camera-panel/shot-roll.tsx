import type { CameraPhoto } from '@volt/world';
import { For, Show } from 'solid-js';
import { IconCell } from '../icon-cell/icon-cell.tsx';
import styles from './camera-panel.module.css';

interface ShotRollProps {
  readonly shots: readonly CameraPhoto[];
  readonly onChoose: (shot: CameraPhoto) => void;
}

export const ShotRoll = (props: ShotRollProps) => (
  <Show when={props.shots.length > 0}>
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
  </Show>
);
