import { Show } from 'solid-js';
import { describeMoment } from '../describe-moment.ts';
import { followSource } from '../follow-source.ts';
import { describeModeration } from './describe-moderation.ts';
import type { MessageRowProps } from './forums-panel-props.ts';
import { MessageAuthor } from './message-author.tsx';
import { MessageCommands } from './message-commands.tsx';
import styles from './message-row.module.css';
import { MessageText } from './message-text.tsx';

export const MessageRow = (props: MessageRowProps) => {
  const ownId = followSource(props.player, ({ details }) => details?.id);
  const isNew = () => props.message.position >= props.open.firstUnreadPosition && props.message.authorId !== ownId();
  const isVisible = () => props.message.visibility === 'visible';
  return (
    <article class={[styles['message'], !isVisible() && styles['hidden']]}>
      <header class={styles['bar']}>
        <span class={styles['time']}>{describeMoment(props.message.sentAt)}</span>
        <Show when={isNew()}>
          <b class={styles['new']}>New</b>
        </Show>
        <span>#{props.message.position + 1}</span>
        <MessageCommands {...props} />
      </header>
      <div class={styles['body']}>
        <MessageAuthor
          message={props.message}
          loadFigureImage={props.loadFigureImage}
          onOpenProfile={props.onOpenProfile}
        />
        <div class={styles['text']}>
          <Show when={!isVisible()}>
            <p class={styles['line']}>{describeModeration(props.message)}</p>
          </Show>
          <MessageText text={props.message.text} />
        </div>
      </div>
    </article>
  );
};
