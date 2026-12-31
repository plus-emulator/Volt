import type { VoteCounts } from '@volt/world';
import { createSignal, Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { FollowingFrame } from '../following-frame/following-frame.tsx';
import { placeOnHead } from '../following-frame/place-frame.ts';
import type { RoomView } from '../room-view.ts';
import styles from './vote-mark.module.css';

interface VoteMarkProps {
  readonly accountId: number;
  readonly vote: keyof VoteCounts;
  readonly followAvatar: RoomView['followAvatar'];
}

export const VoteMark = (props: VoteMarkProps) => {
  const [isShown, setIsShown] = createSignal(true);
  return (
    <Show when={isShown()}>
      <FollowingFrame
        follow={(onMove) => props.followAvatar({ accountId: props.accountId, kind: 'player' }, onMove)}
        place={placeOnHead}
      >
        <span
          class={styles['mark']}
          onAnimationEnd={({ currentTarget, target }) => {
            if (target === currentTarget) setIsShown(false);
          }}
        >
          <span class={styles['vote']} data-vote={props.vote}>
            <ArtIcon name={`vote-mark-${props.vote}`} title={props.vote === 'yes' ? 'Yes' : 'No'} />
          </span>
        </span>
      </FollowingFrame>
    </Show>
  );
};
