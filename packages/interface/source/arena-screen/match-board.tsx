import { Show } from 'solid-js';
import { createCountdown } from '../create-countdown.ts';
import type { Arena, SnowstormControls } from '../snowstorm-controls.ts';
import { ContestantTag } from './contestant-tag.tsx';
import { LobChoice } from './lob-choice.tsx';
import styles from './match-board.module.css';
import { OwnScore } from './own-score.tsx';
import { Scoreboard } from './scoreboard.tsx';
import { SnowballRack } from './snowball-rack.tsx';

interface MatchBoardProps {
  readonly arena: Arena;
  readonly controls: SnowstormControls;
}

export const MatchBoard = (props: MatchBoardProps) => {
  const status = () => props.arena.status();
  const secondsToStart = createCountdown(() => status().startsAt);
  const secondsToEnd = createCountdown(() => status().endsAt);
  return (
    <>
      <Show when={status().own}>
        {(own) => (
          <>
            <SnowballRack count={own().snowballCount} isMaking={own().isMaking} onHold={props.arena.holdSnowball} />
            <OwnScore own={own()} player={props.controls.player} loadPortrait={props.controls.loadPortrait} />
          </>
        )}
      </Show>
      <Scoreboard
        teamScores={status().teamScores}
        secondsLeft={status().endsAt === undefined ? undefined : secondsToEnd()}
      />
      <LobChoice arena={props.arena} />
      <Show when={props.arena.pointed()} keyed>
        {(contestant) => <ContestantTag contestant={contestant} followContestant={props.arena.followContestant} />}
      </Show>
      <Show when={secondsToStart()} keyed>
        {(seconds) => <output class={styles['countdown']}>{seconds}</output>}
      </Show>
    </>
  );
};
