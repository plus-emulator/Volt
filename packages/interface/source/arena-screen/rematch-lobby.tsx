import type { SnowstormLobby } from '@volt/world';
import { createCountdown } from '../create-countdown.ts';
import type { SnowstormControls } from '../snowstorm-controls.ts';
import { useWindowTexts } from '../window-texts.tsx';
import { LeaveLink } from './leave-link.tsx';
import { MatchFrame } from './match-frame.tsx';
import styles from './match-result-card.module.css';
import { TeamList } from './team-list.tsx';
import { BLUE_TEAM, RED_TEAM } from './teams.ts';

interface RematchLobbyProps {
  readonly lobby: SnowstormLobby;
  readonly controls: SnowstormControls;
}

export const RematchLobby = (props: RematchLobbyProps) => {
  const readText = useWindowTexts();
  const secondsLeft = createCountdown(() => props.lobby.startsAt);
  const contestants = () =>
    props.lobby.players
      .map((player, order) => ({ ...player, team: order % 2 === 0 ? BLUE_TEAM : RED_TEAM }))
      .map((player) => ({ ...player, skill: player }));
  return (
    <MatchFrame
      title={
        props.lobby.startsAt === undefined
          ? readText('snowwar.lobby_waiting_for_more_players')
          : readText('snowwar.lobby_game_start_countdown', { seconds: secondsLeft() })
      }
      titleTeam={BLUE_TEAM}
      listTeam={(team) => <TeamList team={team} contestants={contestants()} controls={props.controls} />}
    >
      <div class={styles['commands']}>
        <div class={styles['matchesLeft']} />
        <LeaveLink onLeave={props.controls.commands.leave} />
      </div>
    </MatchFrame>
  );
};
