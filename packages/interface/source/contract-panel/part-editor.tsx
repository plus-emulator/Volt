import { type ExchangePart, MOST_CREDITS_IN_PART, MOST_FURNITURE_IN_PART } from '@volt/world';
import { createSignal, Show } from 'solid-js';
import type { FoundFurniture, FurnitureSearch } from '../building-controls.ts';
import { ButtonRow } from '../button-row/button-row.tsx';
import { FurniturePicker } from '../furniture-picker/furniture-picker.tsx';
import { NumberField } from '../number-field/number-field.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import { SelectField, type SelectOption } from '../select-field/select-field.tsx';
import styles from './contract-panel.module.css';

interface PartEditorProps {
  readonly loadSearch: () => Promise<FurnitureSearch>;
  readonly onAdd: (part: ExchangePart) => void;
  readonly onCancel: () => void;
}

type PartKind = 'credits' | 'furniture';

const PART_KINDS: readonly SelectOption<PartKind>[] = [
  { value: 'furniture', title: 'Furniture' },
  { value: 'credits', title: 'Credits' },
];

export const PartEditor = (props: PartEditorProps) => {
  const [kind, setKind] = createSignal<PartKind>('furniture');
  const [wantedAmount, setWantedAmount] = createSignal(1);
  const [picked, setPicked] = createSignal<FoundFurniture>();
  const mostAmount = () => (kind() === 'credits' ? MOST_CREDITS_IN_PART : MOST_FURNITURE_IN_PART);
  const amount = () => Math.min(wantedAmount(), mostAmount());
  const add = (): void => {
    const furniture = picked();
    if (kind() === 'credits') props.onAdd({ amount: amount(), furniture: undefined });
    else if (furniture) {
      props.onAdd({ amount: amount(), furniture: { kind: furniture.kind, typeId: furniture.typeId, posterId: '' } });
    }
  };
  return (
    <div class={styles['editor']}>
      <div class={styles['pair']}>
        <SelectField title="Kind" options={PART_KINDS} value={kind()} onChange={setKind} />
        <NumberField title="How many" least={1} most={mostAmount()} value={amount()} onChange={setWantedAmount} />
      </div>
      <Show when={kind() === 'furniture'}>
        <FurniturePicker loadSearch={props.loadSearch} picked={picked()} onPick={setPicked} />
      </Show>
      <ButtonRow>
        <PushButton onPress={props.onCancel}>Cancel</PushButton>
        <PushButton isDisabled={kind() === 'furniture' && !picked()} onPress={add}>
          Add
        </PushButton>
      </ButtonRow>
    </div>
  );
};
