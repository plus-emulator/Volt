import type { ListedForum } from '@volt/world';
import { describeMoment } from '../describe-moment.ts';
import type { GroupControls } from '../group-controls.ts';
import { GroupBadgeImage } from '../group-badge-image/group-badge-image.tsx';
import styles from './forum-row.module.css';
import { MessageCount } from './message-count.tsx';

interface ForumRowProps {
  readonly forum: ListedForum;
  readonly groups: GroupControls;
}

const describeForum = ({ lastAuthorName, lastMessageAt, messageCount, threadCount }: ListedForum): string => {
  if (messageCount === 0 || threadCount === 0) return 'No messages yet';
  const author = lastAuthorName && ` by ${lastAuthorName}`;
  return `Threads: ${threadCount}. Last message${author}, ${describeMoment(lastMessageAt)}`;
};

export const ForumRow = (props: ForumRowProps) => (
  <li class={styles['item']}>
    <button class={styles['row']} type="button" onClick={() => props.groups.forums.commands.open(props.forum.groupId)}>
      <GroupBadgeImage code={props.forum.badge} loadBadgeImage={props.groups.loadBadgeImage} />
      <span class={styles['words']}>
        <b class={styles['title']}>{props.forum.name}</b>
        <span class={styles['note']}>{describeForum(props.forum)}</span>
      </span>
      <MessageCount messageCount={props.forum.messageCount} unreadCount={props.forum.unreadCount} />
    </button>
  </li>
);
