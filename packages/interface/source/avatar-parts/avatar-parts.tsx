import { For } from 'solid-js';
import { AvatarFrame } from '../avatar-frame/avatar-frame.tsx';
import { placeInView, placeOnHead } from '../avatar-frame/place-frame.ts';
import type { ContributionList } from '../contribution-list.ts';
import type { AvatarPart } from '../contributions.ts';
import { followSource } from '../follow-source.ts';
import type { RoomView } from '../room-view.ts';

interface AvatarPartsProps {
  readonly parts: ContributionList<AvatarPart>;
  readonly followAvatar: RoomView['followAvatar'];
}

export const AvatarParts = (props: AvatarPartsProps) => {
  const parts = followSource(props.parts, ({ entries }) => entries);
  return (
    <For each={parts()}>
      {({ component: Part, isKeptInView, playerId }) => (
        <AvatarFrame
          avatar={{ accountId: playerId, kind: 'player' }}
          followAvatar={props.followAvatar}
          place={isKeptInView ? placeInView : placeOnHead}
        >
          <Part />
        </AvatarFrame>
      )}
    </For>
  );
};
