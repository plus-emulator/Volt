import type { MatchResult } from '@volt/world';
import { For } from 'solid-js';
import type { RoomView } from '../room-view.ts';
import { TeamPlace } from '../team-place/team-place.tsx';
import styles from './team-result.module.css';

interface TeamResultProps {
  readonly team: number;
  readonly result: MatchResult;
  readonly loadPortrait: RoomView['loadPortrait'];
}

export const TeamResult = (props: TeamResultProps) => {
  const members = () =>
    props.result.contestants
      .filter(({ team }) => team === props.team)
      .toSorted((first, second) => second.score - first.score);
  return (
    <section class={styles['team']} data-team={props.team} aria-label={props.team === 1 ? 'Blue team' : 'Red team'}>
      <h3 class={styles['score']}>{props.result.teamScores[props.team - 1]}</h3>
      <For each={members()} keyed={({ playerId }) => playerId}>
        {(member) => (
          <div class={styles['member']}>
            <TeamPlace
              team={props.team}
              member={member()}
              isReady={props.result.rematchIds.has(member().playerId)}
              loadPortrait={props.loadPortrait}
            />
            <dl class={styles['facts']}>
              <dt>Score</dt>
              <dd>{member().score}</dd>
              <dt>Hits</dt>
              <dd>{member().hits}</dd>
              <dt>Knockouts</dt>
              <dd>{member().knockouts}</dd>
            </dl>
          </div>
        )}
      </For>
    </section>
  );
};
