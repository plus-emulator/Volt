import { createSignal, type Element as SolidElement, Show } from 'solid-js';
import { ArtButton } from '../art-button/art-button.tsx';
import { TextField } from '../text-field/text-field.tsx';
import styles from './search-row.module.css';

const LONGEST_SEARCH = 100;

interface SearchRowProps {
  readonly label: string;
  readonly children?: SolidElement;
  readonly onSearch: (text: string) => void;
}

export const SearchRow = (props: SearchRowProps) => {
  const [text, setText] = createSignal('');
  const changeText = (next: string): void => {
    setText(next);
    if (next === '') props.onSearch(next);
  };
  return (
    <div class={styles['search']}>
      <div class={styles['field']}>
        <TextField
          type="search"
          label={props.label}
          text={text()}
          longestText={LONGEST_SEARCH}
          onInput={changeText}
          onEnter={() => props.onSearch(text())}
        />
        <Show when={text()}>
          <ArtButton icon="clear-search" title="×" label="Clear the search" onPress={() => changeText('')} />
        </Show>
      </div>
      {props.children}
    </div>
  );
};
