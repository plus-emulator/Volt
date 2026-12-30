import { Show } from 'solid-js';
import { LinkButton } from '../link-button/link-button.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import { type FriendHeading, UNSORTED_CATEGORY_ID } from './arrange-friends.ts';
import styles from './friend-group-heading.module.css';
import rowStyles from './player-row.module.css';

interface FriendGroupHeadingProps {
  readonly heading: FriendHeading;
  readonly isStriped: boolean;
  readonly hasEveryoneChosen: boolean;
  readonly onFold: () => void;
  readonly onChooseEveryone: () => void;
}

const FEWEST_TO_CHOOSE = 5;

const canChooseEveryone = ({ categoryId, friendCount, isFolded }: FriendHeading): boolean =>
  !isFolded && categoryId === UNSORTED_CATEGORY_ID && friendCount >= FEWEST_TO_CHOOSE;

export const FriendGroupHeading = (props: FriendGroupHeadingProps) => {
  const readText = useWindowTexts();
  return (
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
      <Show when={canChooseEveryone(props.heading)}>
        <LinkButton onPress={props.onChooseEveryone}>
          {readText(props.hasEveryoneChosen ? 'friendlist.unselect_all' : 'friendlist.select_all')}
        </LinkButton>
      </Show>
    </div>
  );
};
