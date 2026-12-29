import type { GroupDraft } from '@volt/world';
import { LabelledField } from '../labelled-field/labelled-field.tsx';
import { LongTextField } from '../text-field/long-text-field.tsx';
import { TextField } from '../text-field/text-field.tsx';

interface GroupIdentityFieldsProps {
  readonly draft: GroupDraft;
  readonly onChange: (change: Partial<GroupDraft>) => void;
}

const LONGEST_NAME = 29;
const LONGEST_DESCRIPTION = 255;

export const GroupIdentityFields = (props: GroupIdentityFieldsProps) => (
  <>
    <LabelledField title="Name of Your Group:">
      <TextField
        type="text"
        label="Name of the group"
        text={props.draft.name}
        longestText={LONGEST_NAME}
        onInput={(name) => props.onChange({ name })}
      />
    </LabelledField>
    <LabelledField title="Give Your Group a Description">
      <LongTextField
        label="Description of the group"
        text={props.draft.description}
        longestText={LONGEST_DESCRIPTION}
        onInput={(description) => props.onChange({ description })}
      />
    </LabelledField>
  </>
);
