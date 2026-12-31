import { type MatchResult, UNLIMITED_MATCHES } from '@volt/world';
import { createSignal, Match, onSettled, Show, Switch } from 'solid-js';
import { createCountdown } from '../create-countdown.ts';
import { followSource } from '../follow-source.ts';
import { LinkButton } from '../link-button/link-button.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import type { SnowstormControls } from '../snowstorm-controls.ts';
import { MatchPurchase } from '../snowstorm-panel/match-purchase.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import { LeaveLink } from './leave-link.tsx';
import styles from './match-result-card.module.css';

interface ResultButtonsProps {
  readonly result: MatchResult;
  readonly controls: SnowstormControls;
}

interface MainButtonProps extends ResultButtonsProps {
  readonly hasAskedRematch: boolean;
  readonly matchesLeft: number;
  readonly onBuy: () => void;
  readonly onJoin: () => void;
}

const SMALLEST_OFFER = 10;

const MatchesLeft = (props: { readonly matchesLeft: number; readonly onBuy: () => void }) => {
  const readText = useWindowTexts();
  return (
    <>
      <p>
        {readText('snowwar.games_left')}{' '}
        <b class={styles['matchesCount']} data-empty={props.matchesLeft === 0 ? '' : undefined}>
          {props.matchesLeft}
        </b>
      </p>
      <span class={styles['more']}>
        <LinkButton onPress={props.onBuy}>{readText('snowwar.buy_x_games')}</LinkButton>
      </span>
    </>
  );
};

const MainButton = (props: MainButtonProps) => {
  const readText = useWindowTexts();
  const secondsToRematch = createCountdown(() => props.result.rematchEndsAt);
  return (
    <Switch
      fallback={
        <PushButton isMainAction onPress={props.onJoin}>
          {readText('snowwar.new_game')}
        </PushButton>
      }
    >
      <Match when={props.matchesLeft === 0 && !props.hasAskedRematch}>
        <PushButton isMainAction onPress={props.onBuy}>
          {readText('snowwar.buy_x_games')}
        </PushButton>
      </Match>
      <Match when={props.result.canRematch}>
        <PushButton isMainAction isDisabled={props.hasAskedRematch} onPress={props.controls.commands.requestRematch}>
          {readText(props.hasAskedRematch ? 'snowwar.please_wait' : 'snowwar.rematch', {
            seconds: secondsToRematch(),
          })}
        </PushButton>
      </Match>
    </Switch>
  );
};

export const ResultButtons = (props: ResultButtonsProps) => {
  const { commands, player, snowstorm } = props.controls;
  const [isJoining, setIsJoining] = createSignal(false);
  const facts = followSource(snowstorm, (source) => source.facts);
  const hasAskedRematch = () => props.result.rematchIds.has(player.details?.id ?? 0);
  const join = (): void => {
    setIsJoining(true);
    commands.join();
  };
  onSettled(commands.request);
  return (
    <MatchPurchase controls={props.controls}>
      {(choose) => {
        const buy = (): void => {
          const offer = facts().offers.find(({ matchCount }) => matchCount === SMALLEST_OFFER);
          if (offer) choose(offer);
        };
        return (
          <div class={styles['commands']}>
            <div class={styles['matchesLeft']}>
              <Show when={facts().matchesLeft !== UNLIMITED_MATCHES && !hasAskedRematch() && !isJoining()}>
                <MatchesLeft matchesLeft={facts().matchesLeft} onBuy={buy} />
              </Show>
            </div>
            <LeaveLink onLeave={commands.leave} />
            <div class={styles['main']}>
              <Show when={!isJoining()}>
                <MainButton
                  {...props}
                  hasAskedRematch={hasAskedRematch()}
                  matchesLeft={facts().matchesLeft}
                  onBuy={buy}
                  onJoin={join}
                />
              </Show>
            </div>
          </div>
        );
      }}
    </MatchPurchase>
  );
};
