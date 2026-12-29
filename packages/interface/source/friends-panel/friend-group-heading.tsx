import { Show } from 'solid-js';
import { LinkButton } from '../link-button/link-button.tsx';
import type { FriendHeading } from './arrange-friends.ts';
import styles from './friend-group-heading.module.css';
import rowStyles from './player-row.module.css';

interface FriendGroupHeadingProps {
  readonly heading: FriendHeading;
  readonly isStriped: boolean;
  readonly hasEveryoneChosen: boolean;
  readonly onFold: () => void;
  readonly onChooseEveryone: () => void;
}

export const FriendGroupHeading = (props: FriendGroupHeadingProps) => (
  <div class={rowStyles['heading']} data-striped={props.isStriped ? '' : undefined}>
    <button
      class={styles['fold']}
      type="button"
      aria-expanded={props.heading.isFolded ? 'false' : 'true'}
      onClick={() => props.onFold()}
    >
      <span class={styles['title']}>
        {props.heading.name} ({props.heading.friendCount})
      </span>
    </button>
    <Show when={!props.heading.isFolded && props.heading.friendCount > 1}>
      <LinkButton onPress={props.onChooseEveryone}>
        {props.hasEveryoneChosen ? 'Unselect all' : 'Select all'}
      </LinkButton>
    </Show>
  </div>
);
