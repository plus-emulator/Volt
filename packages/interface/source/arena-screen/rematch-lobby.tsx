import type { SnowstormLobby } from '@volt/world';
import { For } from 'solid-js';
import { createCountdown } from '../create-countdown.ts';
import type { SnowstormControls } from '../snowstorm-controls.ts';
import { useWindowTexts } from '../window-texts.tsx';
import { ContestantRow } from './contestant-row.tsx';
import { LeaveLink } from './leave-link.tsx';
import { MatchFrame } from './match-frame.tsx';
import styles from './match-result-card.module.css';
import { SkillStars } from './skill-stars.tsx';
import { sortBySkill } from './sort-by-skill.ts';

interface RematchLobbyProps {
  readonly lobby: SnowstormLobby;
  readonly controls: SnowstormControls;
}

const TEAM_COUNT = 2;
const BLUE_TEAM = 1;

export const RematchLobby = (props: RematchLobbyProps) => {
  const readText = useWindowTexts();
  const secondsLeft = createCountdown(() => props.lobby.startsAt);
  const listMembers = (shownTeam: number) =>
    sortBySkill(
      props.lobby.players
        .map((player, order) => ({ ...player, team: (order % TEAM_COUNT) + 1 }))
        .filter(({ team }) => team === shownTeam),
    );
  return (
    <MatchFrame
      title={
        props.lobby.startsAt === undefined
          ? readText('snowwar.lobby_waiting_for_more_players')
          : readText('snowwar.lobby_game_start_countdown', { seconds: secondsLeft() })
      }
      titleTeam={BLUE_TEAM}
      listTeam={(team) => (
        <For each={listMembers(team)} keyed={({ playerId }) => playerId}>
          {(player) => (
            <ContestantRow member={player()} isMarked={false} controls={props.controls} score={undefined}>
              <SkillStars player={player()} />
            </ContestantRow>
          )}
        </For>
      )}
    >
      <div class={styles['commands']}>
        <div class={styles['matchesLeft']} />
        <LeaveLink onLeave={props.controls.commands.leave} />
      </div>
    </MatchFrame>
  );
};
