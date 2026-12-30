import { UNLIMITED_MATCHES } from '@volt/world';
import { Show } from 'solid-js';
import { createCountdown } from '../create-countdown.ts';
import { followSource } from '../follow-source.ts';
import { LinkButton } from '../link-button/link-button.tsx';
import type { SnowstormControls } from '../snowstorm-controls.ts';
import { MatchOffers } from './match-offers.tsx';
import styles from './snowstorm-panel.module.css';
import { WideButton } from './wide-button.tsx';

export type SnowstormPageName = 'start' | 'lessons' | 'ranking';

interface StartPageProps {
  readonly controls: SnowstormControls;
  readonly onOpenPage: (name: SnowstormPageName) => void;
}

const REFUSAL_NOTICES = {
  alreadyPlaying: 'You cannot play until your previous game has finished.',
  noMatchesLeft: 'You have no games left today.',
  failed: 'The hotel could not start a game. Try again in a moment.',
};

export const StartPage = (props: StartPageProps) => {
  const { commands, snowstorm } = props.controls;
  const facts = followSource(snowstorm, (source) => source.facts);
  const blockedSeconds = createCountdown(() => facts().blockedUntil);
  const notice = () => {
    const { isAvailable, refusal } = facts();
    if (!isAvailable) return 'SnowStorm is closed at the moment.';
    if (blockedSeconds() > 0) return `You left a game. You can play again in ${blockedSeconds()} seconds.`;
    return refusal ? REFUSAL_NOTICES[refusal] : '';
  };
  const canPlay = () => facts().isAvailable && blockedSeconds() === 0 && facts().matchesLeft !== 0;
  return (
    <div class={styles['start']}>
      <h3 class={styles['headline']}>Hit or get hit!</h3>
      <p class={styles['pitch']}>Play against other players in epic snowball battles.</p>
      <div class={styles['teaser']} />
      <output class={styles['notice']}>{notice()}</output>
      <div class={styles['links']}>
        <LinkButton onPress={() => props.onOpenPage('lessons')}>How to play</LinkButton>
        <LinkButton onPress={() => props.onOpenPage('ranking')}>Leaderboard</LinkButton>
      </div>
      <div class={styles['footer']}>
        <Show when={facts().matchesLeft !== UNLIMITED_MATCHES}>
          <MatchOffers controls={props.controls} matchesLeft={facts().matchesLeft} offers={facts().offers} />
        </Show>
        <WideButton isDisabled={!canPlay()} onPress={commands.join}>
          Play now!
        </WideButton>
      </div>
    </div>
  );
};
