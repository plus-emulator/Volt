import type { Element as SolidElement } from 'solid-js';
import styles from './icon-cell.module.css';

interface IconCellProps {
  readonly title: string;
  readonly label: string;
  readonly iconUrl: string;
  readonly isSelected: boolean;
  readonly children?: SolidElement;
  readonly onSelect: () => void;
  readonly onChoose?: () => void;
}

export const IconCell = (props: IconCellProps) => (
  <button
    class={styles['cell']}
    type="button"
    title={props.title}
    aria-label={props.label}
    aria-pressed={props.isSelected ? 'true' : 'false'}
    onClick={() => props.onSelect()}
    onDblClick={() => props.onChoose?.()}
  >
    <img class={styles['icon']} src={props.iconUrl} alt="" decoding="async" />
    {props.children}
  </button>
);
