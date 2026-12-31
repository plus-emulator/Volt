import { MOST_CREDITS_IN_PART } from '@volt/world';
import { NumberInput } from '../number-field/number-input.tsx';
import { RadioField } from '../radio-field/radio-field.tsx';
import { Section } from '../wired-fields/section.tsx';
import { useWiredTexts } from '../wired-texts.tsx';
import styles from './contract-panel.module.css';

interface PartBasicsProps {
  readonly kind: number;
  readonly amount: number;
  readonly onKind: (kind: number) => void;
  readonly onAmount: (amount: number) => void;
}

export const CREDITS = 0;
export const FURNITURE = 1;
const PART_KINDS = [CREDITS, FURNITURE] as const;

export const PartBasics = (props: PartBasicsProps) => {
  const text = useWiredTexts();
  return (
    <div class={styles['pair']}>
      <Section title={text('wiredcontracts.element.type')}>
        <RadioField<number>
          title={text('wiredcontracts.element.type')}
          isTitleHidden
          options={PART_KINDS.map((value) => ({ value, title: text(`wiredcontracts.element.type.${value}`) }))}
          value={props.kind}
          onChange={props.onKind}
        />
      </Section>
      <Section title={text('wiredcontracts.element.amount')}>
        <div class={styles['count']}>
          <NumberInput
            label={text('wiredcontracts.element.amount')}
            least={1}
            most={MOST_CREDITS_IN_PART}
            value={props.amount}
            onChange={props.onAmount}
          />
        </div>
      </Section>
    </div>
  );
};
