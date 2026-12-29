import type { MatchResult } from '@volt/world';
import { Show } from 'solid-js';
import { createCountdown } from '../create-countdown.ts';
import { followSource } from '../follow-source.ts';
import { PushButton } from '../push-button/push-button.tsx';
import type { SnowstormControls } from '../snowstorm-controls.ts';
import styles from './match-result-card.module.css';

interface ResultButtonsProps {
  readonly result: MatchResult;
  readonly controls: SnowstormControls;
}

export const ResultButtons = (props: ResultButtonsProps) => {
  const { commands, player, snowstorm } = props.controls;
  const hasNoMatches = followSource(snowstorm, ({ facts }) => facts.matchesLeft === 0);
  const secondsToRematch = createCountdown(() => props.result.rematchEndsAt);
  const hasAskedRematch = () => props.result.rematchIds.has(player.details?.id ?? 0);
  const playAgain = (): void => {
    commands.leave();
    commands.join();
  };
  return (
    <div class={styles['commands']}>
      <PushButton onPress={commands.leave}>Leave</PushButton>
      <Show
        when={props.result.canRematch && secondsToRematch() > 0}
        fallback={
          <PushButton isMainAction isDisabled={hasNoMatches()} onPress={playAgain}>
            New game
          </PushButton>
        }
      >
        <PushButton isMainAction isDisabled={hasAskedRematch() || hasNoMatches()} onPress={commands.requestRematch}>
          {hasAskedRematch() ? 'Waiting for the others' : 'Rematch'} ({secondsToRematch()})
        </PushButton>
      </Show>
    </div>
  );
};
