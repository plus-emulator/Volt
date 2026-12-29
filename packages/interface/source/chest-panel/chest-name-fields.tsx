import { LONGEST_CHEST_DESCRIPTION, LONGEST_CHEST_NAME } from '@volt/world';
import { LabelledField } from '../labelled-field/labelled-field.tsx';
import { LongTextField } from '../text-field/long-text-field.tsx';
import { TextField } from '../text-field/text-field.tsx';
import type { ChestFieldsProps } from './chest-fields-props.ts';

export const ChestNameFields = (props: ChestFieldsProps) => (
  <>
    <LabelledField title="Name">
      <TextField
        type="text"
        label="Name of the chest"
        longestText={LONGEST_CHEST_NAME}
        text={props.settings.name}
        onInput={(name) => props.onChange({ name })}
      />
    </LabelledField>
    <LabelledField title="Description">
      <LongTextField
        label="Description of the chest"
        longestText={LONGEST_CHEST_DESCRIPTION}
        text={props.settings.description}
        onInput={(description) => props.onChange({ description })}
      />
    </LabelledField>
  </>
);
