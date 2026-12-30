import type { SpeechCard as Card, SpeechEnding } from '@volt/world';
import { createEffect, For, Show } from 'solid-js';
import { followSource } from '../follow-source.ts';
import { FollowingFrame } from '../following-frame/following-frame.tsx';
import { placeInView } from '../following-frame/place-frame.ts';
import { LinkButton } from '../link-button/link-button.tsx';
import type { RoomControls } from '../room-controls.ts';
import { followSpeechTime } from './follow-speech-time.ts';
import { readSpeechText } from './read-speech-text.ts';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './speech-card.module.css';
import { SpeakerSign } from './speaker-sign.tsx';

interface SpeechCardProps {
  readonly card: Card;
  readonly controls: RoomControls;
}

const finishSpeech = ({ card, controls }: SpeechCardProps, ending: SpeechEnding): void => {
  const { room, wiredRoom } = controls;
  wiredRoom.cinematic.finishSpeechCard(room.visit.roomId, card.speechId, ending);
  wiredRoom.snapshot.cinematic.closeSpeechCard(card.speaker);
};

export const SpeechCard = (props: SpeechCardProps) => {
  const readText = useWindowTexts();
  const runs = readSpeechText(props.card.text);
  const length = runs.reduce((sum, { text }) => sum + text.length, 0);
  const isSpeakerHere = followSource(props.controls.room, (room) => {
    const { id, kind } = props.card.speaker;
    return kind === 'avatar' ? room.avatars.has(id) : room.findFurniture({ id, kind }) !== undefined;
  });

  const { canContinue, typedLength } = followSpeechTime(props.card, length, () => finishSpeech(props, 'timedOut'));

  createEffect(
    () => (isSpeakerHere() ? undefined : { card: props.card, controls: props.controls }),
    (abandoned) => {
      if (abandoned) finishSpeech(abandoned, 'speakerGone');
    },
  );

  return (
    <FollowingFrame
      place={placeInView}
      follow={(onMove) => props.controls.view.followHolder(props.card.speaker, onMove)}
    >
      <article class={[styles['card'], props.card.isOnRight && styles['mirrored']]}>
        <SpeakerSign speaker={props.card.speaker} controls={props.controls} />
        <p class={styles['text']}>
          <For each={runs}>
            {({ marks, start, text }) => (
              <span class={marks.map((mark) => styles[mark])}>
                {text.slice(0, Math.max(0, typedLength() - start))}
                <span class={styles['untyped']}>{text.slice(Math.max(0, typedLength() - start))}</span>
              </span>
            )}
          </For>
        </p>
        <Show when={props.card.canContinueAfter !== undefined}>
          <div class={[styles['next'], !canContinue() && styles['untyped']]}>
            <LinkButton isDisabled={!canContinue()} onPress={() => finishSpeech(props, 'continued')}>
              {readText('cinematic.speech.next')}
            </LinkButton>
          </div>
        </Show>
      </article>
    </FollowingFrame>
  );
};
