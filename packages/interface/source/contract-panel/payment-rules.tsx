import { type ExchangeRule, MOST_PAYMENTS } from '@volt/world';
import { Repeat, Show } from 'solid-js';
import { ButtonRow } from '../button-row/button-row.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import type { ContractFieldsProps } from './contract-fields-props.ts';
import { RuleEditor } from './rule-editor.tsx';

const EMPTY_RULE: ExchangeRule = [];

export const PaymentRules = (props: ContractFieldsProps) => {
  const payments = () => (props.contract.payments.length > 0 ? props.contract.payments : [EMPTY_RULE]);
  const replace = (position: number, rule: ExchangeRule): void =>
    props.onChange({ payments: payments().with(position, rule) });
  const remove = (position: number): void => props.onChange({ payments: payments().toSpliced(position, 1) });
  return (
    <>
      <Repeat count={payments().length}>
        {(position) => (
          <RuleEditor
            title={position === 0 ? 'Players pay' : 'Or they pay'}
            rule={payments()[position] ?? EMPTY_RULE}
            building={props.building}
            canChange={props.canChange}
            onChange={(rule) => replace(position, rule)}
            onRemove={payments().length > 1 ? () => remove(position) : undefined}
          />
        )}
      </Repeat>
      <Show when={props.canChange && payments().length < MOST_PAYMENTS}>
        <ButtonRow>
          <PushButton onPress={() => props.onChange({ payments: [...payments(), EMPTY_RULE] })}>
            Add another way to pay
          </PushButton>
        </ButtonRow>
      </Show>
    </>
  );
};
