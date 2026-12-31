import { type MatchResult, UNLIMITED_MATCHES } from '@volt/world';
import { Match, Show, Switch } from 'solid-js';
import { CLUB_PAGE_LINK } from '../club-controls.ts';
import { createCountdown } from '../create-countdown.ts';
import { followSource } from '../follow-source.ts';
import { LinkButton } from '../link-button/link-button.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import type { SnowstormControls } from '../snowstorm-controls.ts';
import { useWindowTexts } from '../window-texts.tsx';
import { LeaveLink } from './leave-link.tsx';
import styles from './match-result-card.module.css';

interface ResultButtonsProps {
  readonly result: MatchResult;
  readonly controls: SnowstormControls;
}

interface PlayAgainProps extends ResultButtonsProps {
  readonly hasNoMatches: boolean;
  readonly onJoinClub: () => void;
}

const PlayAgain = (props: PlayAgainProps) => {
  const { commands, player } = props.controls;
  const readText = useWindowTexts();
  const secondsToRematch = createCountdown(() => props.result.rematchEndsAt);
  const hasAskedRematch = () => props.result.rematchIds.has(player.details?.id ?? 0);
  const playAgain = (): void => {
    commands.leave();
    commands.join();
  };
  return (
    <Switch
      fallback={
        <PushButton isMainAction onPress={playAgain}>
          {readText('snowwar.new_game')}
        </PushButton>
      }
    >
      <Match when={props.hasNoMatches}>
        <PushButton isMainAction onPress={props.onJoinClub}>
          {readText('catalog.vip.buy.title')}
        </PushButton>
      </Match>
      <Match when={props.result.canRematch && secondsToRematch() > 0}>
        <PushButton isMainAction isDisabled={hasAskedRematch()} onPress={commands.requestRematch}>
          {readText(hasAskedRematch() ? 'snowwar.please_wait' : 'snowwar.rematch', { seconds: secondsToRematch() })}
        </PushButton>
      </Match>
    </Switch>
  );
};

export const ResultButtons = (props: ResultButtonsProps) => {
  const { commands, shop, snowstorm } = props.controls;
  const readText = useWindowTexts();
  const matchesLeft = followSource(snowstorm, ({ facts }) => facts.matchesLeft);
  const hasNoMatches = () => matchesLeft() === 0;
  const openClubPage = (): void => {
    commands.leave();
    shop.links.follow(`catalog/open/${CLUB_PAGE_LINK}`);
  };
  return (
    <div class={styles['commands']}>
      <div class={styles['matchesLeft']}>
        <Show when={matchesLeft() !== UNLIMITED_MATCHES}>
          <p>
            {readText('snowwar.games_left')} <b class={styles['matchesCount']}>{matchesLeft()}</b>
          </p>
          <span class={styles['club']}>
            <LinkButton onPress={openClubPage}>{readText('snowwar.get_more_games')}</LinkButton>
          </span>
        </Show>
      </div>
      <LeaveLink onLeave={commands.leave} />
      <div class={styles['main']}>
        <PlayAgain {...props} hasNoMatches={hasNoMatches()} onJoinClub={openClubPage} />
      </div>
    </div>
  );
};
