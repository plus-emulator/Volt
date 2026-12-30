import { type EventTexts, LONGEST_EVENT_NAME, LONGEST_EVENT_TEXT } from '@volt/world';
import { LabelledField } from '../labelled-field/labelled-field.tsx';
import { LongTextField } from '../text-field/long-text-field.tsx';
import { TextField } from '../text-field/text-field.tsx';
import { useWindowTexts } from '../window-texts.tsx';

interface EventTextFieldsProps {
  readonly texts: EventTexts;
  readonly onChange: (change: Partial<EventTexts>) => void;
}

export const EventTextFields = (props: EventTextFieldsProps) => {
  const readText = useWindowTexts();
  return (
    <>
      <LabelledField title={readText('roomad.catalog_name')}>
        <TextField
          type="text"
          label=""
          longestText={LONGEST_EVENT_NAME}
          text={props.texts.name}
          onInput={(name) => props.onChange({ name })}
        />
      </LabelledField>
      <LabelledField title={readText('roomad.catalog_description')}>
        <LongTextField
          label=""
          longestText={LONGEST_EVENT_TEXT}
          text={props.texts.text}
          onInput={(text) => props.onChange({ text })}
        />
      </LabelledField>
    </>
  );
};
