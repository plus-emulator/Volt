import { type Element as SolidElement, Show } from 'solid-js';
import styles from './icon-cell.module.css';

interface IconCellProps {
  readonly title: string;
  readonly label: string;
  readonly iconUrl?: string | undefined;
  readonly isFramed?: boolean | undefined;
  readonly isFaded?: boolean | undefined;
  readonly isNew?: boolean | undefined;
  readonly isSelected: boolean;
  readonly children?: SolidElement;
  readonly onSelect: () => void;
  readonly onChoose?: () => void;
  readonly onPull?: (() => void) | undefined;
}

export const IconCell = (props: IconCellProps) => (
  <button
    class={styles[props.isFramed ? 'framed' : 'cell']}
    data-part="cell"
    type="button"
    title={props.title}
    aria-label={props.isNew ? `${props.label}, new` : props.label}
    data-new={props.isNew ? '' : undefined}
    data-faded={props.isFaded ? '' : undefined}
    aria-pressed={props.isSelected ? 'true' : 'false'}
    onClick={() => props.onSelect()}
    onDblClick={() => props.onChoose?.()}
    onDragStart={(event) => {
      if (props.onPull) event.preventDefault();
    }}
    onPointerLeave={({ currentTarget, pointerType }) => {
      if (pointerType === 'mouse' && currentTarget.matches(':active')) props.onPull?.();
    }}
  >
    <Show when={props.iconUrl}>
      {(iconUrl) => <img class={styles['icon']} src={iconUrl()} alt="" decoding="async" />}
    </Show>
    {props.children}
  </button>
);
