import type { Player, QuickPoll } from '@volt/world';
import { For, Show } from 'solid-js';
import { FollowingFrame } from '../following-frame/following-frame.tsx';
import { placeOnHead } from '../following-frame/place-frame.ts';
import { ButtonRow } from '../button-row/button-row.tsx';
import { createCountdown } from '../create-countdown.ts';
import type { PollControls } from '../poll-controls.ts';
import { ProgressBar } from '../progress-bar/progress-bar.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import type { RoomView } from '../room-view.ts';
import styles from './quick-poll-card.module.css';

interface QuickPollCardProps {
  readonly quickPoll: QuickPoll;
  readonly controls: PollControls;
  readonly player: Player;
  readonly view: RoomView;
}

export const QuickPollCard = (props: QuickPollCardProps) => {
  const { commands, roomPolls } = props.controls;
  const secondsLeft = createCountdown(() => props.quickPoll.endsAt);
  const total = () => props.quickPoll.counts.yes + props.quickPoll.counts.no;
  const canVote = () => secondsLeft() > 0 && !props.quickPoll.votes.has(props.player.details?.id ?? 0);
  const vote = (isYes: boolean): void => commands.vote(props.quickPoll.questionId, isYes);
  return (
    <>
      <aside class={styles['card']} aria-label="Quick poll">
        <strong>{props.quickPoll.text}</strong>
        <Show
          when={canVote()}
          fallback={
            <div class={styles['counts']}>
              Yes
              <ProgressBar label="Yes" progress={props.quickPoll.counts.yes} goal={total()} />
              No
              <ProgressBar label="No" progress={props.quickPoll.counts.no} goal={total()} />
            </div>
          }
        >
          <ButtonRow>
            <PushButton onPress={() => vote(true)}>Yes</PushButton>
            <PushButton onPress={() => vote(false)}>No</PushButton>
          </ButtonRow>
        </Show>
        <Show when={secondsLeft() > 0} fallback={<PushButton onPress={roomPolls.closeQuickPoll}>Close</PushButton>}>
          <span>{secondsLeft()} seconds left</span>
        </Show>
      </aside>
      <For each={[...props.quickPoll.votes]} keyed={([accountId]) => accountId}>
        {(cast) => (
          <FollowingFrame
            follow={(onMove) => props.view.followAvatar({ accountId: cast()[0], kind: 'player' }, onMove)}
            place={placeOnHead}
          >
            <span class={styles['vote']} data-vote={cast()[1]}>
              {cast()[1] === 'yes' ? 'Yes' : 'No'}
            </span>
          </FollowingFrame>
        )}
      </For>
    </>
  );
};
