import { type EventTexts, LONGEST_EVENT_NAME, LONGEST_EVENT_TEXT } from '@volt/world';
import { LabelledField } from '../labelled-field/labelled-field.tsx';
import { FieldWithError } from '../room-basics/field-with-error.tsx';
import { LongTextField } from '../text-field/long-text-field.tsx';
import { TextField } from '../text-field/text-field.tsx';

interface EventTextFieldsProps {
  readonly nameTitle: string;
  readonly textTitle: string;
  readonly texts: EventTexts;
  readonly nameError?: string | undefined;
  readonly onChange: (change: Partial<EventTexts>) => void;
  readonly onLeave?: () => void;
}

export const EventTextFields = (props: EventTextFieldsProps) => (
  <>
    <LabelledField title={props.nameTitle}>
      <FieldWithError error={props.nameError}>
        <TextField
          type="text"
          label=""
          longestText={LONGEST_EVENT_NAME}
          text={props.texts.name}
          onInput={(name) => props.onChange({ name })}
          onLeave={() => props.onLeave?.()}
        />
      </FieldWithError>
    </LabelledField>
    <LabelledField title={props.textTitle}>
      <LongTextField
        label=""
        longestText={LONGEST_EVENT_TEXT}
        text={props.texts.text}
        onInput={(text) => props.onChange({ text })}
        onLeave={() => props.onLeave?.()}
      />
    </LabelledField>
  </>
);
