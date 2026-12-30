import { UNLIMITED_MATCHES } from '@volt/world';
import { Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { CLUB_PAGE_LINK } from '../club-controls.ts';
import { createCountdown } from '../create-countdown.ts';
import { followSource } from '../follow-source.ts';
import { LinkButton } from '../link-button/link-button.tsx';
import { loadPanelArt } from '../panel-art.ts';
import type { SnowstormControls } from '../snowstorm-controls.ts';
import { useWindowTexts } from '../window-texts.tsx';
import { writeMinutes } from '../write-duration.ts';
import { MatchOffers } from './match-offers.tsx';
import { RefusalCard } from './refusal-card.tsx';
import styles from './snowstorm-panel.module.css';
import { WideButton } from './wide-button.tsx';

export type SnowstormPageName = 'start' | 'lessons' | 'ranking';

interface StartPageProps {
  readonly controls: SnowstormControls;
  readonly onOpenPage: (name: SnowstormPageName) => void;
}

export const StartPage = (props: StartPageProps) => {
  loadPanelArt('snowstorm-play');
  const { commands, shop, snowstorm } = props.controls;
  const readText = useWindowTexts();
  const facts = followSource(snowstorm, (source) => source.facts);
  const blockedSeconds = createCountdown(() => facts().blockedUntil);
  const canPlay = () => facts().isAvailable && blockedSeconds() === 0 && facts().matchesLeft !== 0;
  return (
    <div class={styles['start']}>
      <h3 class={styles['headline']}>{readText('snowwar.descriptionHeader')}</h3>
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
        <WideButton isDisabled={!canPlay()} onPress={commands.join}>
          {blockedSeconds() > 0 ? writeMinutes(blockedSeconds()) : readText('snowwar.play')}
        </WideButton>
        <button
          class={styles['club']}
          type="button"
          onClick={() => shop.links.follow(`catalog/open/${CLUB_PAGE_LINK}`)}
        >
          <ArtIcon name="snowstorm-club" title="HC" />
          <span>Get more free games every day with HC</span>
        </button>
      </div>
      <Show when={facts().refusal}>
        {(refusal) => <RefusalCard refusal={refusal()} onClose={snowstorm.forgetRefusal} />}
      </Show>
    </div>
  );
};
