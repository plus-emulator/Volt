import type { ListedForum } from '@volt/world';

import type { GroupControls } from '../group-controls.ts';
import { GroupBadgeImage } from '../group-badge-image/group-badge-image.tsx';
import { readPlainText } from '../read-plain-text.ts';
import { type TextReader, useWindowTexts } from '../window-texts.tsx';
import { describeAge } from './describe-age.ts';
import styles from './forum-row.module.css';
import { MessageCount } from './message-count.tsx';

interface ForumRowProps {
  readonly forum: ListedForum;
  readonly groups: GroupControls;
}

const describeForum = (readText: TextReader, forum: ListedForum): string => {
  if (forum.messageCount === 0) return 'No messages yet';
  if (forum.lastAuthorName === '') return '';
  const details = readText('groupforum.view.forum_details', {
    rating: forum.score,
    last_author_name: forum.lastAuthorName,
    update_time: describeAge(readText, forum.lastMessageAt),
  });
  return readPlainText(details);
};

export const ForumRow = (props: ForumRowProps) => {
  const readText = useWindowTexts();
  return (
    <li class={styles['item']}>
      <button
        class={styles['row']}
        type="button"
        onClick={() => props.groups.forums.commands.open(props.forum.groupId)}
      >
        <GroupBadgeImage code={props.forum.badge} />
        <span class={styles['words']}>
          <b class={styles['title']}>{props.forum.name}</b>
          <span class={styles['note']}>{describeForum(readText, props.forum)}</span>
        </span>
        <MessageCount messageCount={props.forum.messageCount} unreadCount={props.forum.unreadCount} />
      </button>
    </li>
  );
};
