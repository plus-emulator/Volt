import type { RoomBasics } from '@volt/world';
import { SelectField } from '../select-field/select-field.tsx';
import type { WindowTextKey } from '../window-text-keys/window-text-keys.ts';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './room-basics-fields.module.css';

interface VisitorFieldsProps {
  readonly basics: RoomBasics;
  readonly isClubMember: boolean;
  readonly onChange: (change: Partial<RoomBasics>) => void;
}

const SMALLEST_CAPACITY = 10;
const CAPACITY_STEP = 5;
const LARGEST_CAPACITY = 50;
const LARGEST_CLUB_CAPACITY = 75;
const TRADE_OPTIONS: readonly (readonly [RoomBasics['tradePolicy'], WindowTextKey])[] = [
  ['nobody', 'navigator.roomsettings.trade_not_allowed'],
  ['owner', 'navigator.roomsettings.trade_not_with_Controller'],
  ['everyone', 'navigator.roomsettings.trade_allowed'],
];

const listCapacities = (currentCapacity: number, isClubMember: boolean): readonly number[] => {
  const largest = isClubMember ? LARGEST_CLUB_CAPACITY : LARGEST_CAPACITY;
  const stepCount = (largest - SMALLEST_CAPACITY) / CAPACITY_STEP + 1;
  const offered = Array.from({ length: stepCount }, (_capacity, step) => SMALLEST_CAPACITY + step * CAPACITY_STEP);
  return [...new Set([...offered, currentCapacity])].toSorted((one, other) => one - other);
};

export const VisitorFields = (props: VisitorFieldsProps) => {
  const text = useWindowTexts();
  const capacities = () =>
    listCapacities(props.basics.capacity, props.isClubMember).map((value) => ({ value, title: String(value) }));
  return (
    <div class={styles['pair']}>
      <SelectField
        title={text('navigator.maxvisitors')}
        options={capacities()}
        value={props.basics.capacity}
        onChange={(capacity) => props.onChange({ capacity })}
      />
      <SelectField
        title={text('navigator.tradesettings')}
        options={TRADE_OPTIONS.map(([value, key]) => ({ value, title: text(key) }))}
        value={props.basics.tradePolicy}
        onChange={(tradePolicy) => props.onChange({ tradePolicy })}
      />
    </div>
  );
};
