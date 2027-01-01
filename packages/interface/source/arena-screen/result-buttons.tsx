import { type MatchResult, UNLIMITED_MATCHES } from '@volt/world';
import { createSignal, Match, onSettled, Show, Switch } from 'solid-js';
import { createCountdown } from '../create-countdown.ts';
import { followSource } from '../follow-source.ts';
import type { HotelControls } from '../hotel-controls.ts';
import { LinkButton } from '../link-button/link-button.tsx';
import { MatchPurchase } from '../match-purchase/match-purchase.tsx';
import { MatchesLeft } from '../match-purchase/matches-left.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import { LeaveLink } from './leave-link.tsx';
import styles from './match-result-card.module.css';

interface ResultButtonsProps {
  readonly result: MatchResult;
  readonly controls: Pick<HotelControls, 'catalogue' | 'locateImage' | 'player' | 'purse' | 'snowstorm'>;
}

interface MainButtonProps extends ResultButtonsProps {
  readonly hasAskedRematch: boolean;
  readonly matchesLeft: number;
  readonly onBuy: () => void;
  readonly onJoin: () => void;
}

const SMALLEST_OFFER = 10;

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
        <PushButton
          isMainAction
          isDisabled={props.hasAskedRematch}
          onPress={props.controls.snowstorm.commands.requestRematch}
        >
          {readText(props.hasAskedRematch ? 'snowwar.please_wait' : 'snowwar.rematch', {
            seconds: secondsToRematch(),
          })}
        </PushButton>
      </Match>
    </Switch>
  );
};

export const ResultButtons = (props: ResultButtonsProps) => {
  const { player } = props.controls;
  const { commands, snowstorm } = props.controls.snowstorm;
  const readText = useWindowTexts();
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
                <p>
                  <MatchesLeft count={facts().matchesLeft} />
                </p>
                <span class={styles['more']}>
                  <LinkButton onPress={buy}>{readText('snowwar.buy_x_games')}</LinkButton>
                </span>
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
