import { For, Show } from 'solid-js';
import { followSource } from '../follow-source.ts';
import { LinkButton } from '../link-button/link-button.tsx';
import { loadPanelArt } from '../panel-art.ts';
import type { HotelControls } from '../hotel-controls.ts';
import { ScreenEffects } from '../screen-effects/screen-effects.tsx';
import { SpeechCard } from '../speech-card/speech-card.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './cinematic-stage.module.css';

export const CinematicStage = (props: {
  readonly controls: Pick<HotelControls, 'building' | 'room' | 'view' | 'wired' | 'wiredRoom'>;
}) => {
  loadPanelArt('cinematic');
  const readText = useWindowTexts();
  const { cinematic } = props.controls.wiredRoom.snapshot;
  const rules = followSource(cinematic, (source) => source.rules);
  const speechCards = followSource(cinematic, (source) => source.speechCards);
  const canChangeWired = followSource(props.controls.wired.wired, (wired) => wired.canChange);
  const isPlayTest = followSource(props.controls.room, (room) => room.isPlayTest);
  return (
    <div class={[styles['stage'], rules() && styles['directed']]}>
      <ScreenEffects cinematic={cinematic} />
      <div class={[styles['bar'], styles['top']]}>
        <p class={styles['notice']}>{readText('wired.cinematic.indicator')}</p>
        <Show when={rules()?.canSkip || (rules() && canChangeWired() && !isPlayTest())}>
          <span class={styles['skip']}>
            <LinkButton onPress={props.controls.wiredRoom.cinematic.skip}>
              {readText('wired.cinematic.skip')}
            </LinkButton>
          </span>
        </Show>
      </div>
      <div class={[styles['bar'], styles['bottom']]} />
      <For each={speechCards()}>{(card) => <SpeechCard card={card} controls={props.controls} />}</For>
    </div>
  );
};
