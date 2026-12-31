import { LONGEST_PAYMENT_TEXT } from '@volt/world';
import { RadioField } from '../radio-field/radio-field.tsx';
import { TextField } from '../text-field/text-field.tsx';
import { Section } from '../wired-fields/section.tsx';
import { WiredSelect } from '../wired-select/wired-select.tsx';
import { useWiredTexts } from '../wired-texts.tsx';
import type { ContractSectionsProps } from './contract-sections-props.ts';
import { PaymentRequirements } from './payment-requirements.tsx';

const CHOICES = [0, 1] as const;

export const PaymentSections = (props: ContractSectionsProps) => {
  const text = useWiredTexts();
  const contract = () => props.draft.contract();
  return (
    <>
      <Section title={text('wiredcontracts.payment_contract.mode')}>
        <RadioField
          title={text('wiredcontracts.payment_contract.mode')}
          isTitleHidden
          options={CHOICES.map((mode) => ({
            value: mode,
            title: text(`wiredcontracts.payment_contract.mode.${mode}`),
          }))}
          value={contract().hasListedPayments ? 1 : 0}
          onChange={(mode) => props.draft.change({ hasListedPayments: mode === 1 })}
        />
      </Section>
      <Section title={text('wiredcontracts.payment_contract.receive_text')}>
        <TextField
          type="text"
          label={text('wiredcontracts.payment_contract.receive_text')}
          hint=""
          longestText={LONGEST_PAYMENT_TEXT}
          text={contract().text}
          onInput={(receiveText) => props.draft.change({ text: receiveText })}
        />
      </Section>
      <PaymentRequirements {...props} />
      <Section title={text('wiredcontracts.payment_contract.layout_type')} fold="folded">
        <WiredSelect
          title={text('wiredcontracts.payment_contract.layout_type')}
          options={CHOICES.map((layout) => ({
            value: layout,
            title: text(`wiredcontracts.payment_contract.layout_type.${layout}`),
          }))}
          value={contract().isForGame ? 1 : 0}
          onChange={(layout) => props.draft.change({ isForGame: layout === 1 })}
        />
      </Section>
    </>
  );
};
