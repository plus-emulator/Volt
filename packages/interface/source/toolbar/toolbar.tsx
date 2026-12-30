import { createSignal, type Element as SolidElement } from 'solid-js';
import { BarDivider } from '../bar-divider/bar-divider.tsx';
import { FoldArrow } from '../fold-arrow/fold-arrow.tsx';
import styles from './toolbar.module.css';

interface ToolbarProps {
  readonly foldedStart: SolidElement;
  readonly children: SolidElement;
  readonly foldedEnd: SolidElement;
  readonly end: SolidElement;
}

const placeLabel = ({
  clientX,
  clientY,
  currentTarget,
}: PointerEvent & { readonly currentTarget: HTMLElement }): void => {
  currentTarget.style.setProperty('--pointer-x', `${clientX}px`);
  currentTarget.style.setProperty('--pointer-y', `${clientY}px`);
};

export const Toolbar = (props: ToolbarProps) => {
  const [isFolded, setIsFolded] = createSignal(false);
  return (
    <nav class={styles['toolbar']} aria-label="Hotel" onPointerOver={placeLabel} onPointerMove={placeLabel}>
      <FoldArrow
        side="start"
        label={isFolded() ? 'Show the hotel buttons' : 'Hide the hotel buttons'}
        isFolded={isFolded()}
        onPress={() => setIsFolded(!isFolded())}
      />
      <div class={styles['buttons']} hidden={isFolded()}>
        {props.foldedStart}
      </div>
      {props.children}
      <BarDivider />
      <div class={styles['buttons']} hidden={isFolded()}>
        {props.foldedEnd}
      </div>
      {props.end}
    </nav>
  );
};
