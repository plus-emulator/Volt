import type { ConversationLine, MessageRefusal } from '@volt/world';
import { For, Show } from 'solid-js';
import { describeMoment } from '../describe-moment.ts';
import type { HabbiconControls } from '../habbicon-controls.ts';
import { HabbiconImage } from '../habbicon-image/habbicon-image.tsx';
import styles from './conversation-lines.module.css';

interface ConversationLinesProps {
  readonly lines: readonly ConversationLine[];
  readonly loadHabbicon: HabbiconControls['loadImage'];
  readonly onReachStart: () => void;
}

const START_DISTANCE = 100;

const REFUSAL_MESSAGES: Readonly<Record<MessageRefusal['reason'], string>> = {
  friendMuted: 'Not sent: your friend is muted.',
  playerMuted: 'Not sent: you are muted.',
  offline: 'Not sent: your friend is offline.',
  notFriend: 'Not sent: you are not friends.',
  busy: 'Not sent: your friend does not receive messages now.',
  undelivered: 'Not sent: the hotel could not keep this message.',
  rejected: 'Not sent: the hotel refused this message.',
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
        {({ habbiconId, isOwn, isWaiting, kind, refusal, sentAt, text }) => (
          <li class={[styles['line'], isOwn && styles['own'], isWaiting && styles['waiting'], styles[kind]]}>
            <Show when={kind === 'invitation'}>
              <b>Invites you to a room: </b>
            </Show>
            <Show when={habbiconId > 0} fallback={text}>
              <figure class={styles['habbicon']} aria-label="Habbicon">
                <HabbiconImage habbiconId={habbiconId} loadImage={props.loadHabbicon} />
              </figure>
            </Show>
            <time class={styles['time']}>{describeMoment(sentAt)}</time>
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
