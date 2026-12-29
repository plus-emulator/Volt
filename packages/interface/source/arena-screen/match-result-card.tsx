import type { ContestantResult, MatchResult } from '@volt/world';
import { For } from 'solid-js';
import type { SnowstormControls } from '../snowstorm-controls.ts';
import { TeamPlace } from '../team-place/team-place.tsx';
import styles from './match-result-card.module.css';
import { ResultButtons } from './result-buttons.tsx';
import { TeamResult } from './team-result.tsx';

interface MatchResultCardProps {
  readonly result: MatchResult;
  readonly controls: SnowstormControls;
}

const TEAMS = [1, 2];
const TITLES = ['The game was a tie!', 'Blue team wins!', 'Red team wins!'];

const listAwards = ({ contestants, mostHitsId, mostKnockoutsId }: MatchResult) =>
  [
    { title: 'Most knockouts', winner: contestants.find(({ playerId }) => playerId === mostKnockoutsId) },
    { title: 'Most hits', winner: contestants.find(({ playerId }) => playerId === mostHitsId) },
  ].filter((award): award is { title: string; winner: ContestantResult } => award.winner !== undefined);

export const MatchResultCard = (props: MatchResultCardProps) => (
  <div class={styles['shade']}>
    <section class={styles['card']} aria-label="Results">
      <h2 class={styles['title']}>{TITLES[props.result.winningTeam ?? 0]}</h2>
      <div class={styles['teams']}>
        <For each={TEAMS}>
          {(team) => <TeamResult team={team} result={props.result} loadPortrait={props.controls.loadPortrait} />}
        </For>
      </div>
      <div class={styles['awards']}>
        <For each={listAwards(props.result)}>
          {({ title, winner }) => (
            <div class={styles['award']}>
              <b>{title}</b>
              <TeamPlace team={winner.team} member={winner} loadPortrait={props.controls.loadPortrait} />
            </div>
          )}
        </For>
      </div>
      <ResultButtons {...props} />
    </section>
  </div>
);
