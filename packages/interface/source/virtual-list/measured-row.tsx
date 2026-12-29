import { createSignal, type Element as SolidElement, onSettled } from 'solid-js';
import styles from './virtual-list.module.css';

interface MeasuredRowProps {
  readonly position: number;
  readonly children: SolidElement;
  readonly onMount: (row: Element, position: number) => () => void;
}

export const MeasuredRow = (props: MeasuredRowProps) => {
  const [row, setRow] = createSignal<HTMLElement | undefined>(undefined, { ownedWrite: true });
  onSettled(() => {
    const element = row();
    return element && props.onMount(element, props.position);
  });
  return (
    <div ref={setRow} class={styles['row']}>
      {props.children}
    </div>
  );
};
