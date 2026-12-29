import { createEffect, createMemo, createSignal, type Element as SolidElement } from 'solid-js';
import styles from './virtual-list.module.css';

interface MeasuredRowProps {
  readonly rowKey: unknown;
  readonly children: SolidElement;
  readonly onMount: (row: Element, rowKey: unknown) => () => void;
}

export const MeasuredRow = (props: MeasuredRowProps) => {
  const [row, setRow] = createSignal<HTMLElement | undefined>(undefined, { ownedWrite: true });
  const rowKey = createMemo(() => props.rowKey);
  createEffect(
    () => ({ element: row(), shownKey: rowKey() }),
    ({ element, shownKey }) => element && props.onMount(element, shownKey),
  );
  return (
    <div ref={setRow} class={styles['row']}>
      {props.children}
    </div>
  );
};
