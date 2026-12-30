import { ArtIcon } from '../art-icon/art-icon.tsx';
import { TextField } from '../text-field/text-field.tsx';
import styles from './search-box.module.css';

interface SearchBoxProps {
  readonly label: string;
  readonly longestText: number;
  readonly onInput: (text: string) => void;
}

export const SearchBox = (props: SearchBoxProps) => (
  <div class={styles['box']}>
    <ArtIcon name="group-search" title="" />
    <TextField type="search" label={props.label} longestText={props.longestText} onInput={props.onInput} />
  </div>
);
