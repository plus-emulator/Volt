import type { MatchResult } from '@volt/world';
import { For, Show } from 'solid-js';
import type { SnowstormControls } from '../snowstorm-controls.ts';
import { useWindowTexts } from '../window-texts.tsx';
import { AskFriend } from './ask-friend.tsx';
import { ContestantRow } from './contestant-row.tsx';
import styles from './team-result.module.css';

interface TeamResultProps {
  readonly team: number;
  readonly result: MatchResult;
  readonly controls: SnowstormControls;
}

export const TeamResult = (props: TeamResultProps) => {
  const readText = useWindowTexts();
  const members = () =>
    props.result.contestants
      .filter(({ team }) => team === props.team)
      .toSorted((first, second) => second.score - first.score);
  return (
    <For each={members()} keyed={({ playerId }) => playerId}>
      {(member) => (
        <ContestantRow
          member={member()}
          isMarked={false}
          controls={props.controls}
          corner={<AskFriend contestant={member()} controls={props.controls} />}
          score={
            <>
              {member().score}
              <Show when={props.result.rematchIds.has(member().playerId)}>
                <span class={styles['glow']} />
              </Show>
            </>
          }
        >
          <dl class={styles['counts']} data-team={props.team}>
            <dt>{readText('snowwar.results.hits')}</dt>
            <dd>{member().hits}</dd>
            <dt>{readText('snowwar.results.kills')}</dt>
            <dd>{member().knockouts}</dd>
          </dl>
        </ContestantRow>
      )}
    </For>
  );
};
