import type { FriendHeading } from './arrange-friends.ts';
import styles from './friend-group-heading.module.css';

interface FriendGroupHeadingProps {
  readonly heading: FriendHeading;
  readonly onFold: () => void;
}

export const FriendGroupHeading = (props: FriendGroupHeadingProps) => (
  <button
    class={styles['heading']}
    type="button"
    aria-expanded={props.heading.isFolded ? 'false' : 'true'}
    onClick={() => props.onFold()}
  >
    <span class={styles['title']}>
      {props.heading.name} ({props.heading.friendCount})
    </span>
  </button>
);
