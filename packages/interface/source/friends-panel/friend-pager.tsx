import { Repeat } from 'solid-js';
import { FRIENDS_PER_PAGE, type FriendPages } from './arrange-friends.ts';
import styles from './friend-pager.module.css';
import rowStyles from './player-row.module.css';

interface FriendPagerProps {
  readonly pages: FriendPages;
  readonly isStriped: boolean;
  readonly onTurn: (page: number) => void;
}

export const FriendPager = (props: FriendPagerProps) => (
  <div class={[rowStyles['heading'], styles['pages']]} data-striped={props.isStriped ? '' : undefined}>
    <Repeat count={props.pages.linkCount} from={props.pages.firstPage}>
      {(page) => (
        <button
          class={styles['page']}
          type="button"
          aria-pressed={page === props.pages.shownPage ? 'true' : 'false'}
          onClick={() => props.onTurn(page)}
        >
          {page * FRIENDS_PER_PAGE + 1}-{(page + 1) * FRIENDS_PER_PAGE}
        </button>
      )}
    </Repeat>
  </div>
);
