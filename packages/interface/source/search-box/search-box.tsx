import { ArtIcon } from '../art-icon/art-icon.tsx';
import { loadPanelArt } from '../panel-art.ts';
import { TextField } from '../text-field/text-field.tsx';
import styles from './search-box.module.css';

interface SearchBoxProps {
  readonly label: string;
  readonly longestText: number;
  readonly onInput: (text: string) => void;
}

export const SearchBox = (props: SearchBoxProps) => {
  loadPanelArt('groups', 'etched-field');
  return (
    <div class={styles['box']} data-part="field">
      <ArtIcon name="group-search" title="" />
      <TextField type="search" label={props.label} longestText={props.longestText} onInput={props.onInput} />
    </div>
  );
};
