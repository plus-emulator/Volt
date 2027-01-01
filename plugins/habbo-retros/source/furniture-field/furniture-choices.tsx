import type { FoundFurniture } from '@volt/plugin-api';
import { For } from 'solid-js';
import { ZoomedPicture } from '../zoomed-picture/zoomed-picture.tsx';
import styles from './furniture-field.module.css';

interface FurnitureChoicesProps {
  readonly furniture: readonly FoundFurniture[];
  readonly onPick: (furniture: FoundFurniture) => void;
}

const PICTURE_ROOM = 32;

export const FurnitureChoices = (props: FurnitureChoicesProps) => (
  <div class={styles['list']}>
    <For each={props.furniture}>
      {(furniture) => (
        <button class={styles['furniture']} type="button" onClick={() => props.onPick(furniture)}>
          <span class={styles['picture']}>
            <ZoomedPicture url={furniture.iconUrl} room={PICTURE_ROOM} largestFactor={2} />
          </span>
          {furniture.title}
        </button>
      )}
    </For>
  </div>
);
