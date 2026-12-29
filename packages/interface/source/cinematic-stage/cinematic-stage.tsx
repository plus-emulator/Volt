import { For, Show } from 'solid-js';
import { followSource } from '../follow-source.ts';
import { PushButton } from '../push-button/push-button.tsx';
import type { RoomControls } from '../room-controls.ts';
import { ScreenEffects } from '../screen-effects/screen-effects.tsx';
import { SpeechCard } from '../speech-card/speech-card.tsx';
import styles from './cinematic-stage.module.css';

export const CinematicStage = (props: RoomControls) => {
  const { cinematic } = props.wiredRoom.state;
  const rules = followSource(cinematic, (source) => source.rules);
  const speechCards = followSource(cinematic, (source) => source.speechCards);
  const canChangeWired = followSource(props.wired.wired, (wired) => wired.canChange);
  return (
    <div class={[styles['stage'], rules() && styles['directed']]}>
      <ScreenEffects cinematic={cinematic} />
      <div class={[styles['bar'], styles['top']]}>
        <p class={styles['notice']}>Wired camera</p>
        <Show when={rules()?.canSkip || (rules() && canChangeWired())}>
          <PushButton onPress={props.wiredRoom.cinematic.skip}>Skip</PushButton>
        </Show>
      </div>
      <div class={[styles['bar'], styles['bottom']]} />
      <For each={speechCards()} keyed={({ speechId }) => speechId}>
        {(card) => <SpeechCard card={card()} controls={props} />}
      </For>
    </div>
  );
};
