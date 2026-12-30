import { type SnowstormRefusal, UNLIMITED_MATCHES } from '@volt/world';
import { Show } from 'solid-js';
import { createCountdown } from '../create-countdown.ts';
import { followSource } from '../follow-source.ts';
import { LinkButton } from '../link-button/link-button.tsx';
import type { SnowstormControls } from '../snowstorm-controls.ts';
import type { WindowTextKey } from '../window-text-keys/window-text-keys.ts';
import { useWindowTexts } from '../window-texts.tsx';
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
  const { commands, snowstorm } = props.controls;
  const readText = useWindowTexts();
  const facts = followSource(snowstorm, (source) => source.facts);
  const blockedSeconds = createCountdown(() => facts().blockedUntil);
  const notice = () => {
    const { isAvailable, refusal } = facts();
    if (!isAvailable) return 'SnowStorm is closed at the moment.';
    if (blockedSeconds() > 0) return `You left a game. You can play again in ${blockedSeconds()} seconds.`;
    return refusal ? readText(REFUSAL_KEYS[refusal]) : '';
  };
  const canPlay = () => facts().isAvailable && blockedSeconds() === 0 && facts().matchesLeft !== 0;
  return (
    <div class={styles['start']}>
      <h3 class={styles['headline']}>{readText('snowwar.descriptionHeader')}</h3>
      <p class={styles['pitch']}>{readText('snowwar.descriptionBody')}</p>
      <div class={styles['teaser']} />
      <output class={styles['notice']}>{notice()}</output>
      <div class={styles['links']}>
        <LinkButton onPress={() => props.onOpenPage('lessons')}>{readText('snowwar.instructions.link')}</LinkButton>
        <LinkButton onPress={() => props.onOpenPage('ranking')}>{readText('snowwar.leaderboards.link')}</LinkButton>
      </div>
      <div class={styles['footer']}>
        <Show when={facts().matchesLeft !== UNLIMITED_MATCHES}>
          <MatchOffers controls={props.controls} matchesLeft={facts().matchesLeft} offers={facts().offers} />
        </Show>
        <WideButton isDisabled={!canPlay()} onPress={commands.join}>
          {readText('snowwar.play')}
        </WideButton>
      </div>
    </div>
  );
};
