import type { PluginApi } from '@volt/plugin-api';
import type { RewardLine } from '../generated/messages.ts';
import { NumberField } from '../number-field/number-field.tsx';

interface AmountFieldProps {
  readonly value: number;
  readonly highest: number;
  readonly hotel: PluginApi;
  readonly onChange: (changes: Partial<RewardLine>) => void;
}

export const AmountField = (props: AmountFieldProps) => (
  <NumberField
    title={props.hotel.text('setup.amount')}
    value={props.value}
    lowest={1}
    highest={props.highest}
    isNarrow
    onChange={(amount) => props.onChange({ amount })}
  />
);
