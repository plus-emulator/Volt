import { Show } from 'solid-js';
import { canChangeVisibility } from './describe-moderation.ts';
import { IconCommand } from './icon-command.tsx';
import styles from './row-list.module.css';
import type { ThreadRowProps } from './thread-row.tsx';

export const ThreadCommands = (props: ThreadRowProps) => {
  const isVisible = () => props.thread.visibility === 'visible';
  const report = (): void => {
    const { authorId, authorName, id } = props.thread;
    const { groupId } = props.forum;
    props.onReport({
      kind: 'forum',
      accountId: authorId,
      name: authorName,
      groupId,
      threadId: id,
      messageId: undefined,
    });
  };
  return (
    <span class={styles['commands']}>
      <Show when={canChangeVisibility(props.forum, props.thread)}>
        <IconCommand
          look={isVisible() ? 'hide' : 'restore'}
          icon={isVisible() ? 'message-hide' : 'message-restore'}
          title={isVisible() ? 'Hide' : 'Restore'}
          onPress={() => props.groups.forums.commands.moderateThread(props.thread)}
        />
      </Show>
      <Show when={!props.forum.refusals.report}>
        <IconCommand look="report" icon="message-report" title="Report" onPress={report} />
      </Show>
    </span>
  );
};
