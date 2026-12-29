import { ArtIcon } from '../art-icon/art-icon.tsx';
import styles from './friend-tab.module.css';

export const FindFriendsTab = (props: { readonly onPress: () => void }) => (
  <button class={[styles['tab'], styles['finder']]} type="button" onClick={() => props.onPress()}>
    <span class={styles['face']}>
      <ArtIcon name="new-friend" title="" />
    </span>
    <span class={styles['name']}>Find new friends</span>
  </button>
);
