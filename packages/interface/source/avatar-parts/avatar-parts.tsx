import { For } from 'solid-js';
import type { ContributionList } from '../contribution-list.ts';
import type { AvatarPart } from '../contributions.ts';
import { followSource } from '../follow-source.ts';
import { FollowingFrame } from '../following-frame/following-frame.tsx';
import { placeInView, placeOnHead } from '../following-frame/place-frame.ts';
import type { RoomView } from '../room-view.ts';

export interface AvatarPartsProps {
  readonly parts: ContributionList<AvatarPart>;
  readonly followFigure: RoomView['followFigure'];
}

export const AvatarParts = (props: AvatarPartsProps) => {
  const parts = followSource(props.parts, ({ entries }) => entries);
  return (
    <For each={parts()}>
      {({ component: Part, isKeptInView, playerId }) => (
        <FollowingFrame
          follow={(onMove) => props.followFigure({ accountId: playerId, kind: 'player' }, onMove)}
          place={isKeptInView ? placeInView : placeOnHead}
        >
          <Part />
        </FollowingFrame>
      )}
    </For>
  );
};
