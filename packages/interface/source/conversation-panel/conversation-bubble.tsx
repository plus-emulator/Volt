import type { ConversationLine, MessageRefusal } from '@volt/world';
import { Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { describeMoment } from '../describe-moment.ts';
import { HabbiconImage } from '../habbicon-image/habbicon-image.tsx';
import styles from './conversation-bubble.module.css';
import { LineFigure } from './line-figure.tsx';
import { MessageAge } from './message-age.tsx';

interface ConversationBubbleProps {
  readonly line: ConversationLine;
  readonly speaker: { readonly name: string; readonly figure: string };
  readonly isContinued: boolean;
  readonly hasContinuation: boolean;
}

const REFUSAL_MESSAGES: Readonly<Record<MessageRefusal['reason'], string>> = {
  friendMuted: 'Not sent: your friend is muted.',
  playerMuted: 'Not sent: you are muted.',
  offline: 'Not sent: your friend is offline.',
  notFriend: 'Not sent: you are not friends.',
  busy: 'Not sent: your friend does not receive messages now.',
  undelivered: 'Not sent: the hotel could not keep this message.',
  rejected: 'Not sent: the hotel refused this message.',
};

const Message = (props: ConversationBubbleProps) => {
  const isKeptForLater = () => props.line.isSentOffline && !props.line.isWaiting && !props.line.refusal;
  return (
    <div
      class={[
        styles['line'],
        !props.line.isOwn && styles['friend'],
        props.isContinued && styles['continued'],
        props.hasContinuation && styles['unfinished'],
      ]}
    >
      <span class={styles['face']}>
        <Show when={!props.isContinued}>
          <LineFigure figure={props.speaker.figure} isOwn={props.line.isOwn} />
        </Show>
      </span>
      <div class={styles['words']}>
        <Show when={!props.isContinued}>
          <b class={styles['name']}>{props.speaker.name}:</b>
        </Show>
        <div
          class={[
            styles['bubble'],
            !props.isContinued && styles['pointing'],
            props.line.isWaiting && styles['waiting'],
          ]}
        >
          <Show when={props.line.habbiconId > 0} fallback={props.line.text}>
            <figure class={styles['habbicon']} aria-label="Habbicon">
              <HabbiconImage habbiconId={props.line.habbiconId} />
            </figure>
          </Show>
        </div>
        <Show when={!props.hasContinuation}>
          <MessageAge sentAt={props.line.sentAt} />
        </Show>
        <Show when={isKeptForLater()}>
          <span class={styles['time']}>Offline message sent.</span>
        </Show>
        <Show when={props.line.refusal}>
          {(shown) => (
            <span class={styles['refusal']} role="alert">
              {shown().detail || REFUSAL_MESSAGES[shown().reason]}
            </span>
          )}
        </Show>
      </div>
    </div>
  );
};

export const ConversationBubble = (props: ConversationBubbleProps) => (
  <Show when={props.line.kind === 'invitation'} fallback={<Message {...props} />}>
    <div class={styles['invitation']} title={describeMoment(props.line.sentAt)}>
      <span>
        <ArtIcon name="conversation-invitation" title="" />
      </span>
      <p>Your friend sent you an invitation: {props.line.text}</p>
    </div>
  </Show>
);
