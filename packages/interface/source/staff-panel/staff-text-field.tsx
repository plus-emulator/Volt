import { Show } from 'solid-js';
import { SelectField } from '../select-field/select-field.tsx';
import { LongTextField } from '../text-field/long-text-field.tsx';

interface StaffTextFieldProps {
  readonly hint: string;
  readonly text: string;
  readonly readyTexts: readonly string[];
  readonly onChange: (text: string) => void;
}

const LONGEST_TEXT = 500;
const TEMPLATES_TITLE = 'Select from message templates';

export const StaffTextField = (props: StaffTextFieldProps) => (
  <>
    <Show when={props.readyTexts.length > 0}>
      <SelectField
        title={TEMPLATES_TITLE}
        isTitleHidden
        look="boxed"
        options={[
          { value: '', title: TEMPLATES_TITLE },
          ...props.readyTexts.map((text) => ({ value: text, title: text })),
        ]}
        value={props.readyTexts.includes(props.text) ? props.text : ''}
        onChange={(text) => {
          if (text) props.onChange(text);
        }}
      />
    </Show>
    <LongTextField
      label={props.hint}
      hint={props.hint}
      text={props.text}
      longestText={LONGEST_TEXT}
      onInput={props.onChange}
    />
  </>
);
