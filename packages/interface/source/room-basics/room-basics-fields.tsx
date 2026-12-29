import type { Navigator, RoomBasics } from '@volt/world';
import { followSource } from '../follow-source.ts';
import { LabelledField } from '../labelled-field/labelled-field.tsx';
import { SelectField, type SelectOption } from '../select-field/select-field.tsx';
import { LongTextField } from '../text-field/long-text-field.tsx';
import { TextField } from '../text-field/text-field.tsx';
import { listCapacities } from './list-capacities.ts';
import styles from './room-basics-fields.module.css';

interface RoomBasicsFieldsProps {
  readonly basics: RoomBasics;
  readonly navigator: Navigator;
  readonly isClubMember: boolean;
  readonly longestName: number;
  readonly longestDescription: number;
  readonly onChange: (change: Partial<RoomBasics>) => void;
}

const TRADE_OPTIONS: readonly SelectOption<RoomBasics['tradePolicy']>[] = [
  { value: 'nobody', title: 'Nobody' },
  { value: 'owner', title: 'Only the owner' },
  { value: 'everyone', title: 'Everyone' },
];

export const RoomBasicsFields = (props: RoomBasicsFieldsProps) => {
  const categories = followSource(props.navigator, (navigator) =>
    navigator.categories.map(({ id, name }) => ({ value: id, title: name })),
  );
  const capacities = () =>
    listCapacities(props.basics.capacity, props.isClubMember).map((value) => ({ value, title: String(value) }));
  return (
    <>
      <LabelledField title="Name">
        <TextField
          type="text"
          label="Name of the room"
          text={props.basics.name}
          longestText={props.longestName}
          onInput={(name) => props.onChange({ name })}
        />
      </LabelledField>
      <LabelledField title="Description">
        <LongTextField
          label="Description of the room"
          text={props.basics.description}
          longestText={props.longestDescription}
          onInput={(description) => props.onChange({ description })}
        />
      </LabelledField>
      <SelectField
        title="Category"
        options={categories()}
        value={props.basics.category}
        onChange={(category) => props.onChange({ category })}
      />
      <div class={styles['pair']}>
        <SelectField
          title="Most visitors"
          options={capacities()}
          value={props.basics.capacity}
          onChange={(capacity) => props.onChange({ capacity })}
        />
        <SelectField
          title="Who may trade"
          options={TRADE_OPTIONS}
          value={props.basics.tradePolicy}
          onChange={(tradePolicy) => props.onChange({ tradePolicy })}
        />
      </div>
    </>
  );
};
