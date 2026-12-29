import { type Element as SolidElement, Show } from 'solid-js';
import styles from './icon-cell.module.css';

interface IconCellProps {
  readonly title: string;
  readonly label: string;
  readonly iconUrl?: string | undefined;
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
    <Show when={props.iconUrl}>
      {(iconUrl) => <img class={styles['icon']} src={iconUrl()} alt="" decoding="async" />}
    </Show>
    {props.children}
  </button>
);
