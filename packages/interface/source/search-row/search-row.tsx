import { createSignal, type Element as SolidElement } from 'solid-js';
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
      <TextField
        type="search"
        label={props.label}
        text={text()}
        longestText={LONGEST_SEARCH}
        onInput={changeText}
        onEnter={() => props.onSearch(text())}
      />
      {props.children}
    </div>
  );
};
