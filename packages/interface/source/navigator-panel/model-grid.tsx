import type { RoomModel } from '@volt/world';
import { For } from 'solid-js';
import { IconCell } from '../icon-cell/icon-cell.tsx';
import { Well } from '../well/well.tsx';
import styles from './model-grid.module.css';

interface ModelGridProps {
  readonly models: readonly RoomModel[];
  readonly selectedName: string;
  readonly locateImage: (modelName: string) => string;
  readonly onSelect: (modelName: string) => void;
}

export const ModelGrid = (props: ModelGridProps) => (
  <fieldset class={styles['models']}>
    <legend class={styles['title']}>Choose a floor plan</legend>
    <Well>
      <div class={styles['grid']}>
        <For each={props.models}>
          {({ name, tileCount }) => (
            <IconCell
              title={`${tileCount} tiles`}
              label={`Floor plan with ${tileCount} tiles`}
              iconUrl={props.locateImage(name)}
              isSelected={name === props.selectedName}
              onSelect={() => props.onSelect(name)}
            >
              <span class={styles['size']}>{tileCount} tiles</span>
            </IconCell>
          )}
        </For>
      </div>
    </Well>
  </fieldset>
);
