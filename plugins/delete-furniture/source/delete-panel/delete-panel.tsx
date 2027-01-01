import { LookButton, type PluginApi } from '@volt/plugin-api';
import { createSignal, Show } from 'solid-js';
import { AmountField } from '../amount-field/amount-field.tsx';
import type { ChosenFurniture } from '../create-deletion.ts';
import { FurnitureHead } from '../furniture-head/furniture-head.tsx';
import styles from './delete-panel.module.css';

interface DeletePanelProps {
  readonly hotel: PluginApi;
  readonly furniture: ChosenFurniture;
  readonly owned: number;
  readonly isBusy: boolean;
  readonly onDelete: (amount: number) => void;
  readonly onCancel: () => void;
}

const MOST_AT_ONCE = 500;

export const DeletePanel = (props: DeletePanelProps) => {
  const { text } = props.hotel;
  const [typed, setTyped] = createSignal('1');
  const most = (): number => Math.max(1, Math.min(props.owned, MOST_AT_ONCE));
  const amount = (): number => Math.min(most(), Math.max(1, Math.trunc(Number(typed()) || 1)));
  return (
    <div class={styles['deletion']}>
      <FurnitureHead hotel={props.hotel} furniture={props.furniture} owned={props.owned} />
      <Show when={props.owned > 1}>
        <div class={styles['amount']}>
          <span>{text('amount')}</span>
          <AmountField
            text={text}
            typed={typed()}
            amount={amount()}
            most={most()}
            isBusy={props.isBusy}
            onChange={setTyped}
          />
          <Show when={props.owned > MOST_AT_ONCE}>
            <span class={styles['quiet']}>{text('limit', { count: MOST_AT_ONCE.toLocaleString() })}</span>
          </Show>
        </div>
      </Show>
      <p class={styles['warning']}>{text('warning')}</p>
      <div class={styles['actions']}>
        <LookButton look="plain" isDisabled={props.isBusy} onPress={props.onCancel}>
          {text('cancel')}
        </LookButton>
        <LookButton
          look="danger"
          isDisabled={props.isBusy || props.owned === 0}
          onPress={() => props.onDelete(amount())}
        >
          {text('delete')}
        </LookButton>
      </div>
    </div>
  );
};
