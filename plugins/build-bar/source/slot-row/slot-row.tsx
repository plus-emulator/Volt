import type { PluginApi } from '@volt/plugin-api';
import { Loading, Repeat } from 'solid-js';
import type { SlotView } from '../generated/messages.ts';
import { SlotCell } from '../slot-cell/slot-cell.tsx';
import type { SlotDescriber } from '../slot-describer.ts';
import type { SlotHolder } from '../slot-holder.ts';
import styles from './slot-row.module.css';

interface SlotRowProps {
  readonly hotel: PluginApi;
  readonly slots: readonly SlotView[];
  readonly holder: SlotHolder;
  readonly describe: SlotDescriber;
  readonly openedSlot: number | undefined;
  readonly onOpenOptions: (slot: number) => void;
}

const SLOT_COUNT = 9;

export const SlotRow = (props: SlotRowProps) => (
  <Loading>
    <div class={styles['row']}>
      <Repeat count={SLOT_COUNT}>
        {(slot) => (
          <SlotCell
            hotel={props.hotel}
            number={slot + 1}
            filling={props.slots.find((filled) => filled.slot === slot)}
            describe={props.describe}
            isHeld={props.holder.heldSlot()?.slot === slot}
            isOpened={props.openedSlot === slot}
            onPress={() => props.holder.press(slot)}
            onOpenOptions={() => props.onOpenOptions(slot)}
          />
        )}
      </Repeat>
    </div>
  </Loading>
);
