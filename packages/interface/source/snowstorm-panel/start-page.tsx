import { Portal } from '@solidjs/web';
import { type SnowstormRefusal, UNLIMITED_MATCHES } from '@volt/world';
import { Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { CLUB_PAGE_LINK } from '../club-controls.ts';
import { createCountdown } from '../create-countdown.ts';
import { followSource } from '../follow-source.ts';
import { LinkButton } from '../link-button/link-button.tsx';
import { loadPanelArt } from '../panel-art.ts';
import { PlainAlert } from '../plain-alert/plain-alert.tsx';
import type { SnowstormControls } from '../snowstorm-controls.ts';
import type { WindowTextKey } from '../window-text-keys/window-text-keys.ts';
import { useWindowTexts } from '../window-texts.tsx';
import { writeMinutes } from '../write-duration.ts';
import { MatchOffers } from './match-offers.tsx';
import styles from './snowstorm-panel.module.css';
import { WideButton } from './wide-button.tsx';

export type SnowstormPageName = 'start' | 'lessons' | 'ranking';

interface StartPageProps {
  readonly controls: SnowstormControls;
  readonly onOpenPage: (name: SnowstormPageName) => void;
}

const REFUSAL_KEYS: Readonly<Record<SnowstormRefusal, WindowTextKey>> = {
  alreadyPlaying: 'snowwar.error.has_active_instance',
  noMatchesLeft: 'snowwar.error.no_free_games_left',
  failed: 'snowwar.error.generic',
};

export const StartPage = (props: StartPageProps) => {
  loadPanelArt('snowstorm-play');
  const { commands, shop, snowstorm } = props.controls;
  const readText = useWindowTexts();
  const facts = followSource(snowstorm, (source) => source.facts);
  const blockedSeconds = createCountdown(() => facts().blockedUntil);
  const hasNoMatches = () => facts().matchesLeft === 0;
  const canPress = () => facts().isAvailable && blockedSeconds() === 0;
  const openClubPage = (): void => shop.links.follow(`catalog/open/${CLUB_PAGE_LINK}`);
  const describePress = (): string => {
    if (blockedSeconds() > 0) return writeMinutes(blockedSeconds());
    return readText(hasNoMatches() ? 'catalog.vip.buy.title' : 'snowwar.play');
  };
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
        <WideButton isDisabled={!canPress()} onPress={() => (hasNoMatches() ? openClubPage() : commands.join())}>
          {describePress()}
        </WideButton>
        <span class={styles['club']}>
          <LinkButton onPress={openClubPage}>
            <ArtIcon name="snowstorm-club" title="HC" />
            <span>{readText('snowwar.get_more_games')}</span>
          </LinkButton>
        </span>
      </div>
      <Show when={facts().refusal}>
        {(refusal) => (
          <Portal>
            <PlainAlert text={readText(REFUSAL_KEYS[refusal()])} onClose={snowstorm.forgetRefusal} />
          </Portal>
        )}
      </Show>
    </div>
  );
};
