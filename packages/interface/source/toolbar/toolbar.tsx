import { createSignal, type Element as SolidElement } from 'solid-js';
import { BarDivider } from '../bar-divider/bar-divider.tsx';
import { FoldArrow } from '../fold-arrow/fold-arrow.tsx';
import styles from './toolbar.module.css';

interface ToolbarProps {
  readonly children: SolidElement;
  readonly end: SolidElement;
}

export const Toolbar = (props: ToolbarProps) => {
  const [isFolded, setIsFolded] = createSignal(false);
  return (
    <nav class={styles['toolbar']} aria-label="Hotel">
      <FoldArrow
        side="start"
        label={isFolded() ? 'Show the hotel buttons' : 'Hide the hotel buttons'}
        isFolded={isFolded()}
        onPress={() => setIsFolded(!isFolded())}
      />
      <div class={styles['buttons']} hidden={isFolded()}>
        {props.children}
        <BarDivider />
      </div>
      {props.end}
    </nav>
  );
};
