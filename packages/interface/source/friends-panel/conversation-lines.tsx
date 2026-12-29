import type { ConversationLine, MessageRefusal } from '@volt/world';
import { For, Show } from 'solid-js';
import styles from './conversation-lines.module.css';

interface ConversationLinesProps {
  readonly lines: readonly ConversationLine[];
  readonly onReachStart: () => void;
}

const START_DISTANCE = 100;
const HABBICON_TEXT = 'Habbicon';

const REFUSAL_MESSAGES: Readonly<Record<MessageRefusal['reason'], string>> = {
  friendMuted: 'Not sent: your friend is muted.',
  playerMuted: 'Not sent: you are muted.',
  offline: 'Not sent: your friend is offline.',
  notFriend: 'Not sent: you are not friends.',
  busy: 'Not sent: your friend does not receive messages now.',
  undelivered: 'Not sent: the hotel could not keep this message.',
  rejected: 'Not sent: the hotel refused this message.',
};

const TIME_FORMAT = new Intl.DateTimeFormat(undefined, { timeStyle: 'short' });
const DATE_FORMAT = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' });

const describeTime = (sentAt: number): string => {
  const isToday = new Date(sentAt).toDateString() === new Date().toDateString();
  return (isToday ? TIME_FORMAT : DATE_FORMAT).format(sentAt);
};

export const ConversationLines = (props: ConversationLinesProps) => (
  <div
    class={styles['viewport']}
    onScroll={({ currentTarget: { clientHeight, scrollHeight, scrollTop } }) => {
      if (scrollHeight - clientHeight + scrollTop < START_DISTANCE) props.onReachStart();
    }}
  >
    <ol class={styles['lines']}>
      <For each={props.lines} fallback={<li>No messages yet.</li>}>
        {({ isOwn, isWaiting, kind, refusal, sentAt, text }) => (
          <li class={[styles['line'], isOwn && styles['own'], isWaiting && styles['waiting'], styles[kind]]}>
            <Show when={kind === 'invitation'}>
              <b>Invites you to a room: </b>
            </Show>
            {text || HABBICON_TEXT}
            <time class={styles['time']}>{describeTime(sentAt)}</time>
            <Show when={refusal}>
              {(shown) => (
                <span class={styles['refusal']} role="alert">
                  {shown().detail || REFUSAL_MESSAGES[shown().reason]}
                </span>
              )}
            </Show>
          </li>
        )}
      </For>
    </ol>
  </div>
);
