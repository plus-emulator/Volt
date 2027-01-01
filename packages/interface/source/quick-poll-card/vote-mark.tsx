import type { VoteCounts } from '@volt/world';
import { createSignal, Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { FollowingFrame } from '../following-frame/following-frame.tsx';
import { placeOnHead } from '../following-frame/place-frame.ts';
import type { RoomView } from '../room-view.ts';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './vote-mark.module.css';

interface VoteMarkProps {
  readonly accountId: number;
  readonly vote: keyof VoteCounts;
  readonly followFigure: RoomView['followFigure'];
}

export const VoteMark = (props: VoteMarkProps) => {
  const readText = useWindowTexts();
  const [isShown, setIsShown] = createSignal(true);
  return (
    <Show when={isShown()}>
      <FollowingFrame
        follow={(onMove) => props.followFigure({ accountId: props.accountId, kind: 'player' }, onMove)}
        place={placeOnHead}
      >
        <span
          class={styles['mark']}
          onAnimationEnd={({ currentTarget, target }) => {
            if (target === currentTarget) setIsShown(false);
          }}
        >
          <span class={styles['vote']} data-vote={props.vote}>
            <ArtIcon name={`vote-mark-${props.vote}`} title={readText(`generic.${props.vote}`)} />
          </span>
        </span>
      </FollowingFrame>
    </Show>
  );
};
