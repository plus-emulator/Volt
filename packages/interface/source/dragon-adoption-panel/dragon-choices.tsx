import { type AdoptionStatus, DRAGON_COLORS, type DragonColor } from '@volt/world';
import { For } from 'solid-js';
import type { DragonAdoptionControls } from '../dragon-adoption-controls.ts';
import styles from './dragon-adoption-panel.module.css';
import { DragonChoice } from './dragon-choice.tsx';
import { DragonStage } from './dragon-stage.tsx';

interface DragonChoicesProps {
  readonly status: AdoptionStatus;
  readonly openPreview: DragonAdoptionControls['openPreview'];
  readonly onChoose: (color: DragonColor) => void;
}

export const DragonChoices = (props: DragonChoicesProps) => {
  const packages: HTMLElement[] = [];
  return (
    <div class={styles['choices']}>
      <For each={DRAGON_COLORS}>
        {(color) => (
          <DragonChoice
            color={color}
            isAdopted={props.status === 'adopted'}
            canAdopt={props.status === 'open' || props.status === 'failed'}
            onAdopt={() => props.onChoose(color)}
            onPackage={(element) => packages.push(element)}
          />
        )}
      </For>
      <DragonStage packages={packages} openPreview={props.openPreview} />
    </div>
  );
};
