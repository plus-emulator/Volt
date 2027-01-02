import type { ListedForum } from '@volt/world';
import { GroupBadgeImage } from '../group-badge-image/group-badge-image.tsx';
import { StyledText } from '../styled-text/styled-text.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import { describeMessageAge } from '../describe-message-age.ts';
import { MessageCounts } from './message-counts.tsx';
import styles from './row-list.module.css';

interface ForumRowProps {
  readonly forum: ListedForum;
  readonly onOpen: () => void;
  readonly onOpenProfile: (accountId: number) => void;
}

export const ForumRow = (props: ForumRowProps) => {
  const readText = useWindowTexts();
  return (
    <li class={[styles['row'], styles['forum']]} data-unread={props.forum.unreadCount > 0 ? '' : undefined}>
      <span class={styles['badge']}>
        <GroupBadgeImage code={props.forum.badge} />
      </span>
      <div class={styles['words']}>
        <button class={styles['open']} type="button" onClick={() => props.onOpen()}>
          {props.forum.name}
        </button>
        <p class={styles['details']}>
          <StyledText
            name="groupforum.view.forum_details"
            values={{
              rating: props.forum.score,
              last_author_name: props.forum.lastAuthorName,
              update_time: describeMessageAge(readText, props.forum.lastMessageAt),
            }}
            onFollow={() => props.onOpenProfile(props.forum.lastAuthorId)}
          />
        </p>
      </div>
      <MessageCounts messageCount={props.forum.messageCount} unreadCount={props.forum.unreadCount} />
    </li>
  );
};
