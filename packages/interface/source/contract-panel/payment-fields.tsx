import { LONGEST_PAYMENT_TEXT } from '@volt/world';
import { Show } from 'solid-js';
import { CheckField } from '../check-field/check-field.tsx';
import { LabelledField } from '../labelled-field/labelled-field.tsx';
import { TextField } from '../text-field/text-field.tsx';
import type { ContractFieldsProps } from './contract-fields-props.ts';
import { PaymentRules } from './payment-rules.tsx';

export const PaymentFields = (props: ContractFieldsProps) => (
  <>
    <CheckField
      title="Players choose what they pay, as a donation"
      isChecked={!props.contract.hasListedPayments}
      onChange={(isDonation) => props.onChange({ hasListedPayments: !isDonation })}
    />
    <Show when={props.contract.hasListedPayments}>
      <PaymentRules {...props} />
    </Show>
    <LabelledField title="What they get for it (optional)">
      <TextField
        type="text"
        label="What they get for it"
        longestText={LONGEST_PAYMENT_TEXT}
        text={props.contract.text}
        onInput={(text) => props.onChange({ text })}
      />
    </LabelledField>
    <CheckField
      title="They pay to play a game"
      isChecked={props.contract.isForGame}
      onChange={(isForGame) => props.onChange({ isForGame })}
    />
  </>
);
