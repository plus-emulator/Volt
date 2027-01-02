import { createSignal, type Element as SolidElement } from 'solid-js';
import { BarDivider } from '../bar-divider/bar-divider.tsx';
import { FoldArrow } from '../fold-arrow/fold-arrow.tsx';
import { slideAlong } from '../slide-along.ts';
import styles from './toolbar.module.css';

interface ToolbarProps {
  readonly foldedStart: SolidElement;
  readonly children: SolidElement;
  readonly foldedEnd: SolidElement;
  readonly end: SolidElement;
}

const placeLabel = ({ clientX, clientY, target }: PointerEvent): void => {
  const button = target instanceof Element && target.closest<HTMLElement>('[data-label]');
  if (!button) return;
  button.style.setProperty('--pointer-x', `${clientX}px`);
  button.style.setProperty('--pointer-y', `${clientY}px`);
};

export const Toolbar = (props: ToolbarProps) => {
  const [isFolded, setIsFolded] = createSignal(false);
  let bar: HTMLElement | undefined;
  const turn = (): void => {
    if (bar) slideAlong(bar, () => setIsFolded(!isFolded()));
  };
  return (
    <nav
      ref={(element) => (bar = element)}
      class={styles['toolbar']}
      data-part="toolbar"
      aria-label="Hotel"
      onPointerOver={placeLabel}
      onPointerMove={placeLabel}
    >
      <FoldArrow
        side="start"
        label={isFolded() ? 'Show the hotel buttons' : 'Hide the hotel buttons'}
        isFolded={isFolded()}
        onPress={turn}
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
