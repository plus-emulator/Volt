import { Show } from 'solid-js';
import { LabelledField } from '../labelled-field/labelled-field.tsx';
import { SelectField } from '../select-field/select-field.tsx';
import { LongTextField } from '../text-field/long-text-field.tsx';

interface StaffTextFieldProps {
  readonly title: string;
  readonly text: string;
  readonly readyTexts: readonly string[];
  readonly onChange: (text: string) => void;
}

const LONGEST_TEXT = 500;

export const StaffTextField = (props: StaffTextFieldProps) => (
  <>
    <Show when={props.readyTexts.length > 0}>
      <SelectField
        title="Ready text"
        options={props.readyTexts.map((text) => ({ value: text, title: text }))}
        value={props.text}
        onChange={props.onChange}
      />
    </Show>
    <LabelledField title={props.title}>
      <LongTextField label={props.title} text={props.text} longestText={LONGEST_TEXT} onInput={props.onChange} />
    </LabelledField>
  </>
);
