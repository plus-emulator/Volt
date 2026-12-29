import { IconCell, type PluginApi } from '@volt/plugin-api';
import { createMemo, Loading, Repeat } from 'solid-js';
import type { SlotView } from '../generated/messages.ts';
import type { SlotHolder } from '../slot-holder.ts';
import styles from './slot-row.module.css';

interface SlotRowProps {
  readonly hotel: PluginApi;
  readonly slots: readonly SlotView[];
  readonly holder: SlotHolder;
  readonly onOpenOptions: (slot: number) => void;
}

interface SlotCellProps extends SlotRowProps {
  readonly number: number;
}

const SLOT_COUNT = 9;

const SlotCell = (props: SlotCellProps) => {
  const { text } = props.hotel;
  const describer = createMemo(() => props.hotel.loadFurnitureDescriber());
  const slot = () => props.number - 1;
  const description = createMemo(() => {
    const filled = props.slots.find((entry) => entry.slot === slot());
    return filled && describer()({ kind: filled.wall ? 'wall' : 'floor', typeId: filled.typeId, state: filled.param });
  });
  const label = (): string =>
    text(description() ? 'slot' : 'empty', { number: props.number, name: description()?.title ?? '' });
  return (
    <div
      class={styles['slot']}
      onContextMenu={(event) => {
        event.preventDefault();
        if (description()) props.onOpenOptions(slot());
      }}
    >
      <IconCell
        title={label()}
        label={label()}
        iconUrl={description()?.iconUrl}
        isSelected={props.holder.heldSlot()?.slot === slot()}
        onSelect={() => props.holder.press(slot())}
      >
        <span class={styles['number']}>{props.number}</span>
      </IconCell>
    </div>
  );
};

export const SlotRow = (props: SlotRowProps) => (
  <Loading>
    <div class={styles['row']}>
      <Repeat count={SLOT_COUNT}>{(slot) => <SlotCell {...props} number={slot + 1} />}</Repeat>
    </div>
  </Loading>
);
