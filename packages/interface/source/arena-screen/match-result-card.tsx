import type { ContestantResult, MatchResult } from '@volt/world';
import { For } from 'solid-js';
import type { SnowstormControls } from '../snowstorm-controls.ts';
import { SpeakerFace } from '../speaker-face/speaker-face.tsx';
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
    <section class={styles['ending']} aria-label="Results">
      <div class={styles['top']}>
        <For each={TEAMS}>
          {(team) => (
            <span class={styles['teamScore']} data-team={team} aria-label={team === 1 ? 'Blue score' : 'Red score'}>
              {props.result.teamScores[team - 1]}
            </span>
          )}
        </For>
        <span class={styles['logo']} />
      </div>
      <h2 class={styles['title']}>{TITLES[props.result.winningTeam ?? 0]}</h2>
      <For each={TEAMS}>
        {(team) => <TeamResult team={team} result={props.result} loadPortrait={props.controls.loadPortrait} />}
      </For>
      <div class={styles['awards']}>
        <For each={listAwards(props.result)}>
          {({ title, winner }) => (
            <figure class={styles['award']}>
              <figcaption class={styles['awardTitle']}>{title}</figcaption>
              <span class={styles['awardFace']} data-team={winner.team}>
                <SpeakerFace
                  speaker={{ figure: winner.figure, kind: 'player' }}
                  loadPortrait={props.controls.loadPortrait}
                />
              </span>
              <b class={styles['awardName']}>{winner.name}</b>
            </figure>
          )}
        </For>
      </div>
      <ResultButtons {...props} />
    </section>
  </div>
);
