import type { ForumThread } from '@volt/world';
import { StyledText } from '../styled-text/styled-text.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import { describeMessageAge } from '../describe-message-age.ts';
import { canRead, describeModeration } from './describe-moderation.ts';
import type { OpenForumProps } from './forums-panel-props.ts';
import { MessageCounts } from './message-counts.tsx';
import { ModerationCommands } from './moderation-commands.tsx';
import styles from './row-list.module.css';
import { ThreadMarks } from './thread-marks.tsx';

interface ThreadRowProps extends OpenForumProps {
  readonly thread: ForumThread;
}

const THREAD_AUTHOR = /thread_author/i;

export const ThreadRow = (props: ThreadRowProps) => {
  const readText = useWindowTexts();
  const { commands } = props.controls.groups.forums;
  return (
    <li
      class={[styles['row'], styles['thread']]}
      data-visibility={props.thread.visibility}
      data-unread={props.thread.unreadCount > 0 ? '' : undefined}
    >
      <ThreadMarks thread={props.thread} canChange={!props.forum.refusals.moderate} onChange={commands.changeThread} />
      <div class={styles['words']}>
        <button class={styles['open']} type="button" onClick={() => commands.openThread(props.thread)}>
          {canRead(props.forum, props.thread)
            ? props.thread.title
            : describeModeration(readText, 'thread', props.thread)}
        </button>
        <p class={styles['details']}>
          <StyledText
            name="groupforum.view.thread_details"
            values={{
              thread_author_name: props.thread.authorName,
              creation_time: describeMessageAge(readText, props.thread.startedAt),
              last_author_name: props.thread.lastAuthorName,
              update_time: describeMessageAge(readText, props.thread.lastMessageAt),
            }}
            onFollow={(link) =>
              props.controls.profile.commands.open(
                THREAD_AUTHOR.test(link) ? props.thread.authorId : props.thread.lastAuthorId,
              )
            }
          />
        </p>
      </div>
      <MessageCounts messageCount={props.thread.messageCount} unreadCount={props.thread.unreadCount} />
      <span class={styles['commands']}>
        <ModerationCommands
          forum={props.forum}
          post={props.thread}
          threadId={props.thread.id}
          messageId={undefined}
          onModerate={() => commands.moderateThread(props.thread)}
          onReport={props.controls.safety.reportWindow.open}
        />
      </span>
    </li>
  );
};
