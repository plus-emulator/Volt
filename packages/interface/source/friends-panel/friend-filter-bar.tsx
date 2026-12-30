import { ArtIcon } from '../art-icon/art-icon.tsx';
import { TextField } from '../text-field/text-field.tsx';
import type { FriendFilterProps } from './friend-filter.tsx';
import styles from './friend-list.module.css';

export const FriendFilterBar = (props: FriendFilterProps) => (
  <div class={styles['filter']}>
    <ArtIcon name="friend-search" title="" />
    <TextField type="search" label="Search users" text={props.text} onInput={props.onSearch} />
  </div>
);
