import type { Navigator, RoomBasics } from '@volt/world';
import { createMemo } from 'solid-js';
import { followSource } from '../follow-source.ts';
import { LabelledField } from '../labelled-field/labelled-field.tsx';
import { SelectField } from '../select-field/select-field.tsx';
import { LongTextField } from '../text-field/long-text-field.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import { NameField } from './name-field.tsx';
import { VisitorFields } from './visitor-fields.tsx';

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

export const RoomBasicsFields = (props: RoomBasicsFieldsProps) => {
  const text = useWindowTexts();
  const type = (change: Partial<RoomBasics>): void => (props.onType ?? props.onChange)(change);
  const categories = followSource(props.navigator, (navigator) => navigator.categories);
  const categoryOptions = createMemo(() =>
    categories()
      .filter(({ canChoose, id }) => canChoose || id === props.basics.category)
      .map(({ id, name }) => ({ value: id, title: name })),
  );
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
        options={categoryOptions()}
        value={props.basics.category}
        onChange={(category) => props.onChange({ category })}
      />
      <VisitorFields basics={props.basics} isClubMember={props.isClubMember} onChange={props.onChange} />
    </>
  );
};
