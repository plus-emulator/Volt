import type { ConversationLine, MessageRefusal } from '@volt/world';
import { type Element as SolidElement, Match, Show, Switch } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { HabbiconImage } from '../habbicon-image/habbicon-image.tsx';
import type { WindowTextKey } from '../window-text-keys/window-text-keys.ts';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './conversation-bubble.module.css';
import { AdviceBox } from './advice-box.tsx';
import { LineFigure } from './line-figure.tsx';
import { MessageAge } from './message-age.tsx';

export interface Speaker {
  readonly name: string;
  readonly figure: string;
  readonly openProfile?: () => void;
}

interface ConversationBubbleProps {
  readonly line: ConversationLine;
  readonly speaker: Speaker;
  readonly isContinued: boolean;
  readonly hasContinuation: boolean;
  readonly children?: SolidElement;
}

const REFUSAL_TEXTS: Readonly<Record<MessageRefusal['reason'], WindowTextKey>> = {
  friendMuted: 'messenger.error.receivermuted',
  playerMuted: 'messenger.error.sendermuted',
  offline: 'messenger.error.offline',
  notFriend: 'messenger.error.notfriend',
  busy: 'messenger.error.busy',
  undelivered: 'messenger.error.offline_failed',
  rejected: 'messenger.error.offline_failed',
};

const Refusal = (props: { readonly refusal: MessageRefusal }) => {
  const readText = useWindowTexts();
  const detail = () => props.refusal.detail && `: ${props.refusal.detail}`;
  return (
    <div role="alert">
      <AdviceBox>
        {readText(REFUSAL_TEXTS[props.refusal.reason])}
        {detail()}
      </AdviceBox>
    </div>
  );
};

const SpeakerName = (props: { readonly speaker: Speaker }) => {
  const name = () => <b class={styles['name']}>{props.speaker.name}:</b>;
  return (
    <Show when={props.speaker.openProfile} fallback={name()}>
      {(openProfile) => (
        <button type="button" onClick={() => openProfile()()}>
          {name()}
        </button>
      )}
    </Show>
  );
};

const Bubble = (props: ConversationBubbleProps) => (
  <div class={[styles['bubble'], (props.line.isWaiting || props.line.refusal) && styles['waiting']]}>
    <Show when={!props.isContinued}>
      <span class={styles['arrow']}>
        <ArtIcon name="conversation-arrow" title="" />
      </span>
    </Show>
    <Show when={props.line.habbiconId > 0} fallback={props.children ?? props.line.text}>
      <figure class={styles['habbicon']} aria-label="Habbicon">
        <HabbiconImage habbiconId={props.line.habbiconId} isFacingRight={props.line.isOwn} />
      </figure>
    </Show>
  </div>
);

const Message = (props: ConversationBubbleProps) => {
  const readText = useWindowTexts();
  const isKeptForLater = () => props.line.isSentOffline && !props.line.isWaiting && !props.line.refusal;
  return (
    <>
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
            <SpeakerName speaker={props.speaker} />
          </Show>
          <Bubble {...props} />
          <Show when={!props.hasContinuation}>
            <MessageAge sentAt={props.line.sentAt} />
          </Show>
          <Show when={isKeptForLater() && !props.hasContinuation}>
            <span class={styles['kept']}>{readText('messenger.notification.persisted_message_sent')}</span>
          </Show>
        </div>
      </div>
      <Show when={props.line.refusal}>{(refusal) => <Refusal refusal={refusal()} />}</Show>
    </>
  );
};

export const ConversationBubble = (props: ConversationBubbleProps) => {
  const readText = useWindowTexts();
  return (
    <Switch fallback={<Message {...props} />}>
      <Match when={props.line.kind === 'invitation'}>
        <AdviceBox isInvitation>
          {readText('messenger.invitation')} {props.line.text}
        </AdviceBox>
      </Match>
      <Match when={props.line.kind === 'arrival'}>
        <p class={styles['news']}>{readText('messenger.notification.online')}</p>
      </Match>
      <Match when={props.line.kind === 'departure'}>
        <p class={styles['news']}>{readText('messenger.notification.offline')}</p>
      </Match>
    </Switch>
  );
};
