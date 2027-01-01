import type { RoomBasics } from '@volt/world';
import { SelectField } from '../select-field/select-field.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './room-basics-fields.module.css';
import { TradeField } from './trade-field.tsx';

interface VisitorFieldsProps {
  readonly basics: RoomBasics;
  readonly isClubMember: boolean;
  readonly onChange: (change: Partial<RoomBasics>) => void;
}

const SMALLEST_CAPACITY = 10;
const CAPACITY_STEP = 5;
const LARGEST_CAPACITY = 50;
const LARGEST_CLUB_CAPACITY = 75;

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
      <TradeField
        title={text('navigator.tradesettings')}
        tradePolicy={props.basics.tradePolicy}
        onChange={(tradePolicy) => props.onChange({ tradePolicy })}
      />
    </div>
  );
};
