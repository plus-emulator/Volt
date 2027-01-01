import type { LobbyPlayer, TeamMember } from '@volt/world';
import { type Element as SolidElement, For, Show } from 'solid-js';
import type { SnowstormControls } from '../snowstorm-controls.ts';
import { ContestantRow } from './contestant-row.tsx';
import { SkillStars } from './skill-stars.tsx';

interface RatedContestant extends TeamMember {
  readonly skill: LobbyPlayer | undefined;
}

interface TeamListProps {
  readonly team: number;
  readonly contestants: readonly RatedContestant[];
  readonly controls: SnowstormControls;
  readonly markedId?: number | undefined;
  readonly describeScore?: (playerId: number) => SolidElement;
}

const readLevel = ({ skill }: RatedContestant): number => skill?.level ?? 0;

export const TeamList = (props: TeamListProps) => {
  const listed = () =>
    props.contestants
      .filter(({ team }) => team === props.team)
      .toSorted((first, second) => readLevel(second) - readLevel(first));
  return (
    <For each={listed()} keyed={({ playerId }) => playerId}>
      {(contestant) => (
        <ContestantRow
          contestant={contestant()}
          isMarked={contestant().playerId === props.markedId}
          controls={props.controls}
          score={props.describeScore?.(contestant().playerId)}
        >
          <Show when={contestant().skill}>{(skill) => <SkillStars player={skill()} />}</Show>
        </ContestantRow>
      )}
    </For>
  );
};
