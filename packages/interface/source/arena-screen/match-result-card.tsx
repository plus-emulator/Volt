import type { ContestantResult, MatchResult } from '@volt/world';
import { Show } from 'solid-js';
import type { HotelControls } from '../hotel-controls.ts';
import type { WindowTextKey } from '../window-text-keys/window-text-keys.ts';
import { useWindowTexts } from '../window-texts.tsx';
import { MatchAward } from './match-award.tsx';
import { MatchFrame } from './match-frame.tsx';
import styles from './match-result-card.module.css';
import { ResultButtons } from './result-buttons.tsx';
import { TeamResult } from './team-result.tsx';
import { BLUE_TEAM, RED_TEAM } from './teams.ts';

interface MatchResultCardProps {
  readonly result: MatchResult;
  readonly controls: Pick<HotelControls, 'catalogue' | 'friends' | 'locateImage' | 'player' | 'purse' | 'snowstorm'>;
  readonly onAskFriend: (contestant: ContestantResult) => void;
}

const WINNER_KEYS: Readonly<Record<number, WindowTextKey>> = {
  [BLUE_TEAM]: 'snowwar.team_1_wins',
  [RED_TEAM]: 'snowwar.team_2_wins',
};

export const MatchResultCard = (props: MatchResultCardProps) => {
  const readText = useWindowTexts();
  const findWinner = (winnerId: number, count: 'hits' | 'knockouts'): ContestantResult | undefined =>
    props.result.contestants.find((contestant) => contestant.playerId === winnerId && contestant[count] > 0);
  return (
    <MatchFrame
      title={readText(WINNER_KEYS[props.result.winningTeam ?? 0] ?? 'snowwar.result.tie')}
      titleTeam={props.result.winningTeam}
      teamScores={props.result.teamScores}
      listTeam={(team) => <TeamResult team={team} {...props} />}
    >
      <div class={styles['awards']}>
        <Show when={findWinner(props.result.mostKnockoutsId, 'knockouts')}>
          {(winner) => (
            <MatchAward title={readText('snowwar.most_kills')} winner={winner()} controls={props.controls.snowstorm} />
          )}
        </Show>
        <Show when={findWinner(props.result.mostHitsId, 'hits')}>
          {(winner) => (
            <MatchAward title={readText('snowwar.most_hits')} winner={winner()} controls={props.controls.snowstorm} />
          )}
        </Show>
      </div>
      <ResultButtons {...props} />
    </MatchFrame>
  );
};
