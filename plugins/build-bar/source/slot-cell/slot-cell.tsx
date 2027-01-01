import type { PluginApi } from '@volt/plugin-api';
import { createMemo, Show } from 'solid-js';
import type { SlotView } from '../generated/messages.ts';
import type { SlotDescriber } from '../slot-describer.ts';
import { createLongPress } from './long-press.ts';
import styles from './slot-cell.module.css';

interface SlotCellProps {
  readonly hotel: PluginApi;
  readonly number: number;
  readonly filling: SlotView | undefined;
  readonly describe: SlotDescriber;
  readonly isHeld: boolean;
  readonly isOpened: boolean;
  readonly onPress: () => void;
  readonly onOpenOptions: () => void;
}

export const SlotCell = (props: SlotCellProps) => {
  const { text } = props.hotel;
  const description = createMemo(() => props.filling && props.describe(props.filling));
  const title = (): string => {
    const name = description()?.title;
    return name === undefined ? text('empty') : text('slot', { name, number: props.number });
  };
  const openOptions = (): void => {
    if (props.filling) props.onOpenOptions();
  };
  const longPress = createLongPress(props.hotel, openOptions);
  return (
    <button
      class={styles['slot']}
      type="button"
      title={title()}
      aria-label={`${props.number}: ${title()}`}
      aria-pressed={props.isHeld ? 'true' : 'false'}
      data-opened={props.isOpened ? '' : undefined}
      onClick={() => {
        if (!longPress.isLong()) props.onPress();
      }}
      onContextMenu={(event) => {
        event.preventDefault();
        openOptions();
      }}
      onPointerDown={longPress.start}
      onPointerUp={longPress.stop}
      onPointerLeave={longPress.stop}
    >
      <Show when={description()} fallback={<span class={styles['empty']} />}>
        {(filled) => <img class={styles['icon']} src={filled().iconUrl} alt="" draggable={false} />}
      </Show>
      <span class={styles['number']}>{props.number}</span>
      <Show when={props.filling}>
        <span class={styles['club']} />
      </Show>
    </button>
  );
};
