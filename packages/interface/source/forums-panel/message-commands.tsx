import { Show } from 'solid-js';
import { canChangeVisibility } from './describe-moderation.ts';
import { IconCommand } from './icon-command.tsx';
import type { MessageRowProps } from './message-row.tsx';
import styles from './message-row.module.css';

export const MessageCommands = (props: MessageRowProps) => {
  const { commands } = props.groups.forums;
  const isVisible = () => props.message.visibility === 'visible';
  const report = (): void => {
    const { authorId, authorName, id } = props.message;
    props.onReport({
      kind: 'forum',
      accountId: authorId,
      name: authorName,
      groupId: props.forum.groupId,
      threadId: props.open.thread.id,
      messageId: id,
    });
  };
  return (
    <span class={styles['commands']}>
      <span class={styles['number']}>#{props.message.position + 1}</span>
      <Show when={canChangeVisibility(props.forum, props.message)}>
        <IconCommand
          look={isVisible() ? 'hide' : 'restore'}
          icon={isVisible() ? 'message-hide' : 'message-restore'}
          title={isVisible() ? 'Hide' : 'Restore'}
          onPress={() => commands.moderateMessage(props.open.thread.id, props.message)}
        />
      </Show>
      <Show when={!props.forum.refusals.report}>
        <IconCommand look="report" icon="message-report" title="Report" onPress={report} />
      </Show>
      <Show when={!props.forum.refusals.reply}>
        <IconCommand look="quote" icon="message-quote" title="Quote" onPress={() => props.onQuote(props.message)} />
      </Show>
    </span>
  );
};
