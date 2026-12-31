import { onSettled } from 'solid-js';
import type { DragonAdoptionControls } from '../dragon-adoption-controls.ts';
import styles from './dragon-adoption-panel.module.css';

interface DragonStageProps {
  readonly packages: readonly HTMLElement[];
  readonly openPreview: DragonAdoptionControls['openPreview'];
}

export const DragonStage = (props: DragonStageProps) => {
  let stage: HTMLElement | undefined;
  onSettled(() => {
    const preview = stage && props.openPreview(stage, props.packages);
    return () => void preview?.then(({ close }) => close());
  });
  return (
    <div
      ref={(element) => {
        stage = element;
      }}
      class={styles['stage']}
    />
  );
};
