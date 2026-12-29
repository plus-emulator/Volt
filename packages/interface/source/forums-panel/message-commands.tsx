import { Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { followSource } from '../follow-source.ts';
import { canChangeVisibility } from './can-change-visibility.ts';
import type { MessageRowProps } from './forums-panel-props.ts';
import styles from './message-row.module.css';

export const MessageCommands = (props: MessageRowProps) => {
  const { commands } = props.groups.forums;
  const ownId = followSource(props.player, ({ details }) => details?.id);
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
      <Show when={canChangeVisibility(props.forum, props.message.visibility)}>
        <button
          class={styles['hide']}
          type="button"
          title={isVisible() ? 'Hide' : 'Restore'}
          onClick={() => commands.moderateMessage(props.open.thread.id, props.message)}
        >
          <Show when={isVisible()} fallback={<ArtIcon name="message-restore" title="Restore" />}>
            <ArtIcon name="message-hide" title="Hide" />
          </Show>
        </button>
      </Show>
      <Show when={props.message.authorId !== ownId() && isVisible()}>
        <button class={styles['report']} type="button" title="Report" onClick={report}>
          <ArtIcon name="message-report" title="Report" />
        </button>
      </Show>
      <Show when={props.canReply && isVisible()}>
        <button class={styles['quoter']} type="button" title="Quote" onClick={() => props.onQuote()}>
          <ArtIcon name="message-quote" title="Quote" />
        </button>
      </Show>
    </span>
  );
};
