import { type MatchResult, UNLIMITED_MATCHES } from '@volt/world';
import { Show } from 'solid-js';
import { CLUB_PAGE_LINK } from '../club-controls.ts';
import { createCountdown } from '../create-countdown.ts';
import { followSource } from '../follow-source.ts';
import { LinkButton } from '../link-button/link-button.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import type { SnowstormControls } from '../snowstorm-controls.ts';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './match-result-card.module.css';

interface ResultButtonsProps {
  readonly result: MatchResult;
  readonly controls: SnowstormControls;
}

export const ResultButtons = (props: ResultButtonsProps) => {
  const { commands, player, shop, snowstorm } = props.controls;
  const readText = useWindowTexts();
  const matchesLeft = followSource(snowstorm, ({ facts }) => facts.matchesLeft);
  const hasNoMatches = () => matchesLeft() === 0;
  const secondsToRematch = createCountdown(() => props.result.rematchEndsAt);
  const hasAskedRematch = () => props.result.rematchIds.has(player.details?.id ?? 0);
  const playAgain = (): void => {
    commands.leave();
    commands.join();
  };
  return (
    <div class={styles['commands']}>
      <div class={styles['matchesLeft']}>
        <Show when={matchesLeft() !== UNLIMITED_MATCHES}>
          <p>
            {readText('snowwar.games_left')} <b class={styles['matchesCount']}>{matchesLeft()}</b>
          </p>
          <button
            class={styles['club']}
            type="button"
            onClick={() => shop.links.follow(`catalog/open/${CLUB_PAGE_LINK}`)}
          >
            {readText('snowwar.get_more_games')}
          </button>
        </Show>
      </div>
      <LinkButton onPress={commands.leave}>{readText('snowwar.leave_game')}</LinkButton>
      <div class={styles['main']}>
        <Show
          when={props.result.canRematch && secondsToRematch() > 0}
          fallback={
            <PushButton isMainAction isDisabled={hasNoMatches()} onPress={playAgain}>
              {readText('snowwar.new_game')}
            </PushButton>
          }
        >
          <PushButton isMainAction isDisabled={hasAskedRematch() || hasNoMatches()} onPress={commands.requestRematch}>
            {readText(hasAskedRematch() ? 'snowwar.please_wait' : 'snowwar.rematch', { seconds: secondsToRematch() })}
          </PushButton>
        </Show>
      </div>
    </div>
  );
};
