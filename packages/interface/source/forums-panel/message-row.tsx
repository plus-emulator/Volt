import { Show } from 'solid-js';
import { describeMoment } from '../describe-moment.ts';
import { followSource } from '../follow-source.ts';
import { useWindowTexts } from '../window-texts.tsx';
import { describeAge } from './describe-age.ts';
import { describeModeration } from './describe-moderation.ts';
import type { MessageRowProps } from './forums-panel-props.ts';
import { MessageAuthor } from './message-author.tsx';
import { MessageCommands } from './message-commands.tsx';
import styles from './message-row.module.css';
import { MessageText } from './message-text.tsx';

export const MessageRow = (props: MessageRowProps) => {
  const readText = useWindowTexts();
  const ownId = followSource(props.player, ({ details }) => details?.id);
  const isNew = () => props.message.position >= props.open.firstUnreadPosition && props.message.authorId !== ownId();
  const isVisible = () => props.message.visibility === 'visible';
  return (
    <article class={[styles['message'], !isVisible() && styles['hidden']]}>
      <header class={styles['bar']}>
        <time class={styles['time']} title={describeMoment(props.message.sentAt)}>
          {describeAge(readText, props.message.sentAt)}
        </time>
        <Show when={isNew()}>
          <b class={styles['new']}>New</b>
        </Show>
        <span>#{props.message.position + 1}</span>
        <MessageCommands {...props} />
      </header>
      <div class={styles['body']}>
        <MessageAuthor message={props.message} onOpenProfile={props.onOpenProfile} />
        <div class={styles['text']}>
          <Show when={!isVisible()}>
            <p class={styles['line']}>{describeModeration(readText, 'message', props.message)}</p>
          </Show>
          <MessageText text={props.message.text} />
        </div>
      </div>
    </article>
  );
};
