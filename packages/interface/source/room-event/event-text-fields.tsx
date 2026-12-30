import { type EventTexts, LONGEST_EVENT_NAME, LONGEST_EVENT_TEXT, SHORTEST_EVENT_NAME } from '@volt/world';
import { LabelledField } from '../labelled-field/labelled-field.tsx';
import { LongTextField } from '../text-field/long-text-field.tsx';
import { TextField } from '../text-field/text-field.tsx';

interface EventTextFieldsProps {
  readonly texts: EventTexts;
  readonly onChange: (change: Partial<EventTexts>) => void;
}

export const EventTextFields = (props: EventTextFieldsProps) => (
  <>
    <LabelledField title="Name of the event">
      <TextField
        type="text"
        label={`At least ${SHORTEST_EVENT_NAME} letters`}
        hint=""
        longestText={LONGEST_EVENT_NAME}
        text={props.texts.name}
        onInput={(name) => props.onChange({ name })}
      />
    </LabelledField>
    <LabelledField title="What happens at the event?">
      <LongTextField
        label="What happens at the event?"
        longestText={LONGEST_EVENT_TEXT}
        text={props.texts.text}
        onInput={(text) => props.onChange({ text })}
      />
    </LabelledField>
  </>
);
