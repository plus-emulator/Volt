import type { ForumMessage } from '@volt/world';
import { Show } from 'solid-js';
import { followSource } from '../follow-source.ts';
import { canChangeVisibility } from './can-change-visibility.ts';
import { describeModeration } from './describe-moderation.ts';
import type { ThreadPageProps } from './forums-panel-props.ts';
import { MessageHeader } from './message-header.tsx';
import styles from './message-row.module.css';
import { MessageText } from './message-text.tsx';

interface MessageRowProps extends ThreadPageProps {
  readonly message: ForumMessage;
  readonly canReply: boolean;
  readonly onQuote: () => void;
}

export const MessageRow = (props: MessageRowProps) => {
  const { commands } = props.groups.forums;
  const ownId = followSource(props.player, ({ details }) => details?.id);
  const isNew = () => props.message.position >= props.open.firstUnreadPosition && props.message.authorId !== ownId();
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
    <article class={[styles['message'], isNew() && styles['new'], !isVisible() && styles['hidden']]}>
      <MessageHeader message={props.message} loadPortrait={props.loadPortrait} onOpenProfile={props.onOpenProfile} />
      <Show when={!isVisible()}>
        <p class={styles['line']}>{describeModeration(props.message)}</p>
      </Show>
      <MessageText text={props.message.text} />
      <div class={styles['commands']}>
        <Show when={props.canReply && isVisible()}>
          <button type="button" onClick={() => props.onQuote()}>
            Quote
          </button>
        </Show>
        <Show when={canChangeVisibility(props.forum, props.message.visibility)}>
          <button type="button" onClick={() => commands.moderateMessage(props.open.thread.id, props.message)}>
            {isVisible() ? 'Hide' : 'Restore'}
          </button>
        </Show>
        <Show when={props.message.authorId !== ownId() && isVisible()}>
          <button type="button" onClick={report}>
            Report
          </button>
        </Show>
      </div>
    </article>
  );
};
