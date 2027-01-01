import { createEffect, createMemo, createSignal, type Element as SolidElement } from 'solid-js';
import styles from './virtual-list.module.css';

interface MeasuredRowProps {
  readonly rowKey: unknown;
  readonly position: number;
  readonly count: number;
  readonly spaceBefore: number;
  readonly children: SolidElement;
  readonly onFocus: (position: number) => void;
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
    <li
      ref={setRow}
      class={styles['row']}
      aria-posinset={props.position + 1}
      aria-setsize={props.count}
      onFocusIn={() => props.onFocus(props.position)}
      style={{ 'margin-block-start': `${props.spaceBefore}px` }}
    >
      {props.children}
    </li>
  );
};
