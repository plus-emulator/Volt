import { Show } from 'solid-js';
import { createCountdown } from '../create-countdown.ts';
import type { HotelControls } from '../hotel-controls.ts';
import type { Arena } from '../snowstorm-controls.ts';
import { LobChoice } from './lob-choice.tsx';
import { MatchCountdown } from './match-countdown.tsx';
import { OwnScore } from './own-score.tsx';
import { Scoreboard } from './scoreboard.tsx';
import { SnowballRack } from './snowball-rack.tsx';

interface MatchBoardProps {
  readonly arena: Arena;
  readonly controls: Pick<HotelControls, 'player'>;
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
            <OwnScore own={own()} player={props.controls.player} />
          </>
        )}
      </Show>
      <Scoreboard teamScores={status().teamScores} secondsLeft={secondsToEnd()} />
      <LobChoice arena={props.arena} />
      <MatchCountdown secondsLeft={secondsToStart} />
    </>
  );
};
