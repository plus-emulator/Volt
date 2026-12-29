import type { MatchResult } from '@volt/world';
import { For } from 'solid-js';
import type { RoomView } from '../room-view.ts';
import { SpeakerFace } from '../speaker-face/speaker-face.tsx';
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
      <For each={members()} keyed={({ playerId }) => playerId}>
        {(member) => (
          <div class={styles['member']}>
            <span class={styles['face']} data-ready={props.result.rematchIds.has(member().playerId) ? '' : undefined}>
              <SpeakerFace speaker={{ figure: member().figure, kind: 'player' }} loadPortrait={props.loadPortrait} />
            </span>
            <div class={styles['facts']}>
              <b class={styles['name']}>{member().name}</b>
              <dl class={styles['counts']}>
                <dt>Hits:</dt>
                <dd>{member().hits}</dd>
                <dt>Knockouts:</dt>
                <dd>{member().knockouts}</dd>
              </dl>
            </div>
            <span class={styles['score']} aria-label="Score">
              {member().score}
            </span>
          </div>
        )}
      </For>
    </section>
  );
};
