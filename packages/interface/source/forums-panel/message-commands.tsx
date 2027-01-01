import { Show } from 'solid-js';
import { IconCommand } from './icon-command.tsx';
import type { MessageRowProps } from './message-row.tsx';
import styles from './message-row.module.css';
import { ModerationCommands } from './moderation-commands.tsx';

export const MessageCommands = (props: MessageRowProps) => {
  const { commands } = props.controls.groups.forums;
  return (
    <span class={styles['commands']}>
      <span class={styles['number']}>#{props.message.position + 1}</span>
      <ModerationCommands
        forum={props.forum}
        post={props.message}
        threadId={props.open.thread.id}
        messageId={props.message.id}
        onModerate={() => commands.moderateMessage(props.open.thread.id, props.message)}
        onReport={props.controls.safety.reportWindow.open}
      />
      <Show when={!props.forum.refusals.reply}>
        <IconCommand look="quote" icon="message-quote" title="Quote" onPress={() => props.onQuote(props.message)} />
      </Show>
    </span>
  );
};
