import type { Element as SolidElement } from 'solid-js';
import { TextField } from '../text-field/text-field.tsx';
import styles from './search-row.module.css';

interface SearchRowProps {
  readonly label: string;
  readonly children?: SolidElement;
  readonly onSearch: (text: string) => void;
}

export const SearchRow = (props: SearchRowProps) => (
  <div class={styles['search']}>
    <TextField type="search" label={props.label} onInput={props.onSearch} />
    {props.children}
  </div>
);
