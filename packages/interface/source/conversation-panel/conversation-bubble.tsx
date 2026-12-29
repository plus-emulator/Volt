import type { ConversationLine, MessageRefusal } from '@volt/world';
import { Show } from 'solid-js';
import { describeMoment } from '../describe-moment.ts';
import type { HabbiconControls } from '../habbicon-controls.ts';
import { HabbiconImage } from '../habbicon-image/habbicon-image.tsx';
import { PlayerFace } from '../player-face/player-face.tsx';
import type { RoomView } from '../room-view.ts';
import styles from './conversation-bubble.module.css';

interface ConversationBubbleProps {
  readonly line: ConversationLine;
  readonly speaker: { readonly name: string; readonly figure: string };
  readonly isContinued: boolean;
  readonly loadHabbicon: HabbiconControls['loadImage'];
  readonly loadPortrait: RoomView['loadPortrait'];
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

export const ConversationBubble = (props: ConversationBubbleProps) => (
  <li class={[styles['line'], !props.line.isOwn && styles['friend'], props.isContinued && styles['continued']]}>
    <span class={styles['face']}>
      <Show when={!props.isContinued}>
        <PlayerFace figure={props.speaker.figure} loadPortrait={props.loadPortrait} />
      </Show>
    </span>
    <div
      class={[
        styles['bubble'],
        styles[props.line.kind],
        !props.isContinued && styles['pointing'],
        props.line.isWaiting && styles['waiting'],
      ]}
    >
      <Show when={!props.isContinued}>
        <b class={styles['name']}>{props.speaker.name}:</b>
      </Show>
      <Show when={props.line.kind === 'invitation'}>
        <b>Your friend sent you an invitation: </b>
      </Show>
      <Show when={props.line.habbiconId > 0} fallback={props.line.text}>
        <figure class={styles['habbicon']} aria-label="Habbicon">
          <HabbiconImage habbiconId={props.line.habbiconId} loadImage={props.loadHabbicon} />
        </figure>
      </Show>
      <time class={styles['time']}>{describeMoment(props.line.sentAt)}</time>
      <Show when={props.line.refusal}>
        {(shown) => (
          <span class={styles['refusal']} role="alert">
            {shown().detail || REFUSAL_MESSAGES[shown().reason]}
          </span>
        )}
      </Show>
    </div>
  </li>
);
