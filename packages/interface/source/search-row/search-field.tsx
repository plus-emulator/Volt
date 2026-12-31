import { Show } from 'solid-js';
import { TextField } from '../text-field/text-field.tsx';
import { ClearButton } from './clear-button.tsx';
import styles from './search-row.module.css';

interface SearchFieldProps {
  readonly label: string;
  readonly text: string;
  readonly longestText: number;
  readonly onInput: (text: string) => void;
  readonly onEnter: () => void;
  readonly onClear: () => void;
}

export const SearchField = (props: SearchFieldProps) => (
  <div class={styles['field']}>
    <TextField
      type="search"
      label={props.label}
      text={props.text}
      longestText={props.longestText}
      onInput={props.onInput}
      onEnter={props.onEnter}
    />
    <Show when={props.text}>
      <ClearButton onPress={props.onClear} />
    </Show>
  </div>
);
