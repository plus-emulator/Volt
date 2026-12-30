import type { Navigator, RoomBasics } from '@volt/world';
import { followSource } from '../follow-source.ts';
import { LabelledField } from '../labelled-field/labelled-field.tsx';
import { SelectField } from '../select-field/select-field.tsx';
import { LongTextField } from '../text-field/long-text-field.tsx';
import { TextField } from '../text-field/text-field.tsx';
import { listCapacities } from './list-capacities.ts';
import styles from './room-basics-fields.module.css';
import { useWindowTexts } from '../window-texts.tsx';
import type { WindowTextKey } from '../window-text-keys/window-text-keys.ts';

interface RoomBasicsFieldsProps {
  readonly basics: RoomBasics;
  readonly navigator: Navigator;
  readonly isClubMember: boolean;
  readonly longestName: number;
  readonly longestDescription: number;
  readonly onChange: (change: Partial<RoomBasics>) => void;
}

const TRADE_OPTIONS: readonly (readonly [RoomBasics['tradePolicy'], WindowTextKey])[] = [
  ['nobody', 'navigator.roomsettings.trade_not_allowed'],
  ['owner', 'navigator.roomsettings.trade_not_with_Controller'],
  ['everyone', 'navigator.roomsettings.trade_allowed'],
];

export const RoomBasicsFields = (props: RoomBasicsFieldsProps) => {
  const text = useWindowTexts();
  const categories = followSource(props.navigator, (navigator) =>
    navigator.categories.map(({ id, name }) => ({ value: id, title: name })),
  );
  const capacities = () =>
    listCapacities(props.basics.capacity, props.isClubMember).map((value) => ({ value, title: String(value) }));
  return (
    <>
      <LabelledField title={text('navigator.roomname')}>
        <TextField
          type="text"
          label={text('navigator.createroom.roomnameinfo')}
          text={props.basics.name}
          longestText={props.longestName}
          onInput={(name) => props.onChange({ name })}
        />
      </LabelledField>
      <LabelledField title={text('navigator.roomdesc')}>
        <LongTextField
          label={text('navigator.createroom.roomdescinfo')}
          hint={text('navigator.createroom.roomdescinfo')}
          text={props.basics.description}
          longestText={props.longestDescription}
          onInput={(description) => props.onChange({ description })}
        />
      </LabelledField>
      <SelectField
        title={text('navigator.category')}
        options={categories()}
        value={props.basics.category}
        onChange={(category) => props.onChange({ category })}
      />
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
    </>
  );
};
