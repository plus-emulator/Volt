import { Show } from 'solid-js';
import styles from './searching-icon.module.css';

interface SearchingIconProps {
  readonly isSearching: boolean;
}

export const SearchingIcon = (props: SearchingIconProps) => (
  <Show when={props.isSearching}>
    <span class={styles['icon']} />
  </Show>
);
