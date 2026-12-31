import { MOST_PAYMENTS } from '@volt/world';
import { Repeat } from 'solid-js';
import { ExchangeParts } from '../exchange-parts/exchange-parts.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import { Section } from '../wired-fields/section.tsx';
import { useWiredTexts } from '../wired-texts.tsx';
import styles from './contract-panel.module.css';
import type { ContractSectionsProps } from './contract-sections-props.ts';

export const PaymentRequirements = (props: ContractSectionsProps) => {
  const text = useWiredTexts();
  const isDisabled = () => {
    const { hasListedPayments, kind } = props.draft.contract();
    return kind === 'payment' && !hasListedPayments;
  };
  return (
    <fieldset class={styles['group']} disabled={isDisabled()}>
      <Section title={text('wiredcontracts.payment_requirements')}>
        <div class={styles['rules']}>
          <Repeat count={props.draft.payments().length}>
            {(position) => (
              <ExchangeParts
                title={text('wiredcontracts.payment_rule', { i: position + 1 })}
                parts={props.draft.payments()[position] ?? []}
                describe={props.describe}
                editing={props.draft.editRule(position, text('wiredcontracts.add_element.title'))}
                onPress={(_part, place) => props.draft.openPart(position, place)}
                onRemove={position > 0 ? () => props.draft.removePayment(position) : undefined}
              />
            )}
          </Repeat>
          <PushButton
            isDisabled={props.draft.payments().length >= MOST_PAYMENTS}
            onPress={() => props.draft.addPayment()}
          >
            {text('wiredcontracts.payment_add_more')}
          </PushButton>
        </div>
      </Section>
    </fieldset>
  );
};
