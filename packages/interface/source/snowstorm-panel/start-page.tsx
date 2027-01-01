import { UNLIMITED_MATCHES } from '@volt/world';
import { Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { CLUB_CENTER_LINK } from '../club-controls.ts';
import { createCountdown } from '../create-countdown.ts';
import { followSource } from '../follow-source.ts';
import type { HotelControls } from '../hotel-controls.ts';
import { JoiningRefusal } from '../joining-refusal/joining-refusal.tsx';
import { LinkButton } from '../link-button/link-button.tsx';
import { loadPanelArt } from '../panel-art.ts';
import { PushButton } from '../push-button/push-button.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import { writeMinutes } from '../write-duration.ts';
import { MatchOffers } from './match-offers.tsx';
import outlineStyles from '../outlined-text/outlined-text.module.css';
import styles from './snowstorm-panel.module.css';

export type SnowstormPageName = 'start' | 'lessons' | 'ranking';

interface StartPageProps {
  readonly controls: Pick<HotelControls, 'catalogue' | 'links' | 'locateImage' | 'purse' | 'snowstorm'>;
  readonly onOpenPage: (name: SnowstormPageName) => void;
}

export const StartPage = (props: StartPageProps) => {
  loadPanelArt('snowstorm-play');
  const { links } = props.controls;
  const { commands, snowstorm } = props.controls.snowstorm;
  const readText = useWindowTexts();
  const facts = followSource(snowstorm, (source) => source.facts);
  const blockedSeconds = createCountdown(() => facts().blockedUntil);
  const canPress = () => facts().isAvailable && blockedSeconds() === 0;
  return (
    <div class={styles['start']}>
      <h3 class={[styles['headline'], outlineStyles['outlined']]}>{readText('snowwar.descriptionHeader')}</h3>
      <p class={styles['pitch']}>
        {facts().isAvailable ? readText('snowwar.descriptionBody') : 'SnowStorm is closed at the moment.'}
      </p>
      <div class={styles['teaser']} />
      <div class={styles['links']}>
        <LinkButton onPress={() => props.onOpenPage('lessons')}>{readText('snowwar.instructions.link')}</LinkButton>
        <LinkButton onPress={() => props.onOpenPage('ranking')}>{readText('snowwar.leaderboards.link')}</LinkButton>
      </div>
      <div class={styles['footer']}>
        <Show when={facts().matchesLeft !== UNLIMITED_MATCHES}>
          <MatchOffers controls={props.controls} matchesLeft={facts().matchesLeft} offers={facts().offers} />
        </Show>
        <Show when={facts().matchesLeft !== 0}>
          <div class={styles['play']}>
            <PushButton isMainAction isDisabled={!canPress()} onPress={commands.join}>
              {blockedSeconds() > 0 ? writeMinutes(blockedSeconds()) : readText('snowwar.play')}
            </PushButton>
          </div>
        </Show>
        <span class={styles['club']}>
          <LinkButton onPress={() => links.follow(CLUB_CENTER_LINK)}>
            <ArtIcon name="snowstorm-club" title="HC" />
            <span>{readText('snowwar.get_more_games')}</span>
          </LinkButton>
        </span>
      </div>
      <JoiningRefusal snowstorm={snowstorm} />
    </div>
  );
};
