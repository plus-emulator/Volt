import { Show } from 'solid-js';
import { ArtButton } from '../art-button/art-button.tsx';
import { TextField } from '../text-field/text-field.tsx';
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
      <ArtButton icon="clear-search" title="×" label="Clear the search" onPress={props.onClear} />
    </Show>
  </div>
);
