import { SelectField } from '@volt/plugin-api';
import { NumberField } from '../number-field/number-field.tsx';
import { AmountField } from './amount-field.tsx';
import type { KindFieldsProps } from './reward-fields.tsx';
import styles from './reward-form.module.css';

const COMMON_TYPES: readonly number[] = [-1, 0, 5];
const HIGHEST_TYPE = 2_147_483_647;
const HIGHEST_AMOUNT = 1_000_000;

export const CurrencyFields = (props: KindFieldsProps) => {
  const { text } = props.hotel;
  const listCurrencies = () => {
    const common = COMMON_TYPES.map((value) => ({ value, title: text(`setup.currency.${value}`) }));
    const { currency } = props.reward;
    if (COMMON_TYPES.includes(currency)) return common;
    return [...common, { value: currency, title: text('setup.currency.other', { type: currency }) }];
  };
  return (
    <div class={styles['row']}>
      <SelectField
        title={text('setup.currency')}
        options={listCurrencies()}
        value={props.reward.currency}
        onChange={(currency) => props.onChange({ currency })}
      />
      <NumberField
        title={text('setup.type')}
        value={props.reward.currency}
        lowest={-1}
        highest={HIGHEST_TYPE}
        isNarrow
        onChange={(currency) => props.onChange({ currency })}
      />
      <AmountField value={props.reward.amount} highest={HIGHEST_AMOUNT} hotel={props.hotel} onChange={props.onChange} />
    </div>
  );
};
