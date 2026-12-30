import type { Navigator, RoomBasics } from '@volt/world';
import { followSource } from '../follow-source.ts';
import { LabelledField } from '../labelled-field/labelled-field.tsx';
import { SelectField } from '../select-field/select-field.tsx';
import { LongTextField } from '../text-field/long-text-field.tsx';
import { listCapacities } from './list-capacities.ts';
import { NameField } from './name-field.tsx';
import styles from './room-basics-fields.module.css';
import { useWindowTexts } from '../window-texts.tsx';
import type { WindowTextKey } from '../window-text-keys/window-text-keys.ts';

interface RoomBasicsFieldsProps {
  readonly basics: RoomBasics;
  readonly navigator: Navigator;
  readonly isClubMember: boolean;
  readonly longestName: number;
  readonly longestDescription: number;
  readonly descriptionTitle: string;
  readonly nameError: string | undefined;
  readonly hasHints?: boolean;
  readonly onChange: (change: Partial<RoomBasics>) => void;
  readonly onType?: (change: Partial<RoomBasics>) => void;
  readonly onLeave?: () => void;
}

const TRADE_OPTIONS: readonly (readonly [RoomBasics['tradePolicy'], WindowTextKey])[] = [
  ['nobody', 'navigator.roomsettings.trade_not_allowed'],
  ['owner', 'navigator.roomsettings.trade_not_with_Controller'],
  ['everyone', 'navigator.roomsettings.trade_allowed'],
];

export const RoomBasicsFields = (props: RoomBasicsFieldsProps) => {
  const text = useWindowTexts();
  const type = (change: Partial<RoomBasics>): void => (props.onType ?? props.onChange)(change);
  const categories = followSource(props.navigator, (navigator) =>
    navigator.categories.map(({ id, name }) => ({ value: id, title: name })),
  );
  const capacities = () =>
    listCapacities(props.basics.capacity, props.isClubMember).map((value) => ({ value, title: String(value) }));
  return (
    <>
      <NameField
        name={props.basics.name}
        longestName={props.longestName}
        hint={props.hasHints ? text('navigator.createroom.roomnameinfo') : ''}
        error={props.nameError}
        onChange={(name) => type({ name })}
        onLeave={props.onLeave}
      />
      <LabelledField title={props.descriptionTitle}>
        <LongTextField
          label={text('navigator.roomdesc')}
          hint={props.hasHints ? text('navigator.createroom.roomdescinfo') : ''}
          text={props.basics.description}
          longestText={props.longestDescription}
          onInput={(description) => type({ description })}
          onLeave={() => props.onLeave?.()}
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
