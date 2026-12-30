import { LabelledField } from '../labelled-field/labelled-field.tsx';
import { TextField } from '../text-field/text-field.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import { FieldWithError } from './field-with-error.tsx';

interface NameFieldProps {
  readonly name: string;
  readonly longestName: number;
  readonly hint: string;
  readonly error: string | undefined;
  readonly onChange: (name: string) => void;
  readonly onLeave?: (() => void) | undefined;
}

export const NameField = (props: NameFieldProps) => {
  const readText = useWindowTexts();
  return (
    <LabelledField title={readText('navigator.roomname')}>
      <FieldWithError error={props.error}>
        <TextField
          type="text"
          label={readText('navigator.roomname')}
          hint={props.hint}
          text={props.name}
          longestText={props.longestName}
          onInput={props.onChange}
          onLeave={() => props.onLeave?.()}
        />
      </FieldWithError>
    </LabelledField>
  );
};
