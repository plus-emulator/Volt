import type { Element as SolidElement } from 'solid-js';
import styles from './selectable-row.module.css';

interface SelectableRowProps {
  readonly label: string;
  readonly isSelected: boolean;
  readonly children: SolidElement;
  readonly onSelect: () => void;
}

export const SelectableRow = (props: SelectableRowProps) => (
  <button
    class={styles['row']}
    type="button"
    aria-label={props.label}
    aria-pressed={props.isSelected ? 'true' : 'false'}
    onClick={() => props.onSelect()}
  >
    {props.children}
  </button>
);
