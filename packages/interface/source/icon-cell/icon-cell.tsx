import { type Element as SolidElement, Show } from 'solid-js';
import styles from './icon-cell.module.css';

interface IconCellProps {
  readonly title: string;
  readonly label: string;
  readonly iconUrl?: string | undefined;
  readonly isFramed?: boolean | undefined;
  readonly isNew?: boolean | undefined;
  readonly isSelected: boolean;
  readonly children?: SolidElement;
  readonly onSelect: () => void;
  readonly onChoose?: () => void;
}

export const IconCell = (props: IconCellProps) => (
  <button
    class={styles[props.isFramed ? 'framed' : 'cell']}
    type="button"
    title={props.title}
    aria-label={props.isNew ? `${props.label}, new` : props.label}
    data-new={props.isNew ? '' : undefined}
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
