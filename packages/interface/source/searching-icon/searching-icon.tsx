import { Show } from 'solid-js';
import { loadPanelArt } from '../panel-art.ts';
import styles from './searching-icon.module.css';

interface SearchingIconProps {
  readonly isSearching: boolean;
}

export const SearchingIcon = (props: SearchingIconProps) => {
  loadPanelArt('searching');
  return (
    <Show when={props.isSearching}>
      <span class={styles['icon']} />
    </Show>
  );
};
