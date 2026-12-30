import { ArtIcon } from '../art-icon/art-icon.tsx';
import { TextField } from '../text-field/text-field.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import type { FriendFilterProps } from './friend-filter.tsx';
import styles from './friend-list.module.css';

export const FriendFilterBar = (props: FriendFilterProps) => {
  const readText = useWindowTexts();
  return (
    <div class={styles['filter']}>
      <ArtIcon name="friend-search" title="" />
      <TextField type="search" label={readText('friendlist.tip.search')} text={props.text} onInput={props.onSearch} />
    </div>
  );
};
