import { Show } from 'solid-js';
import { LabelledField } from '../labelled-field/labelled-field.tsx';
import { TextField } from '../text-field/text-field.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './name-field.module.css';

interface NameFieldProps {
  readonly name: string;
  readonly longestName: number;
  readonly hasError: boolean;
  readonly onChange: (name: string) => void;
}

export const NameField = (props: NameFieldProps) => {
  const readText = useWindowTexts();
  return (
    <LabelledField title={readText('navigator.roomname')}>
      <span class={styles['field']} data-has-error={props.hasError ? '' : undefined}>
        <TextField
          type="text"
          label={readText('navigator.createroom.roomnameinfo')}
          text={props.name}
          longestText={props.longestName}
          onInput={props.onChange}
        />
        <Show when={props.hasError}>
          <span class={styles['error']} role="alert">
            {readText('navigator.createroom.nameerr')}
          </span>
        </Show>
      </span>
    </LabelledField>
  );
};
