import { findRewardStatus, type RewardTrack, type TrackReward } from '@volt/world';
import { createMemo, createSignal, For } from 'solid-js';
import type { ProgressControls } from '../progress-controls.ts';
import { findPage, layOutPrizes, placePoints } from './prize-layout.ts';
import { PrizePages, PrizePoints, PrizeTiers } from './prize-tiers.tsx';
import { TrackPrize } from './track-prize.tsx';
import styles from './track-prizes.module.css';

interface TrackPrizesProps {
  readonly track: RewardTrack;
  readonly controls: ProgressControls;
  readonly onUpgrade: () => void;
}

const BAR_WIDTH = 602;

export const TrackPrizes = (props: TrackPrizesProps) => {
  const layout = createMemo(() => layOutPrizes(props.track.rewards));
  const [page, setPage] = createSignal<number>((previous) =>
    Math.min(layout().pageCount - 1, previous ?? findPage(layout(), props.track.points)),
  );
  const findRewardPage = (reward: TrackReward): number => findPage(layout(), reward.requiredPoints);
  const shownRewards = () => props.track.rewards.filter((reward) => findRewardPage(reward) === page());
  const shownPoints = () => [...new Set(shownRewards().map(({ requiredPoints }) => requiredPoints))];
  const place = (points: number): number => Math.round(placePoints(layout(), points, page()));
  const waiting = () =>
    props.track.rewards.filter(
      (reward) => findRewardStatus(props.track, reward) === 'ready' && findRewardPage(reward) !== page(),
    );
  const waitingBefore = () => waiting().filter((reward) => findRewardPage(reward) < page()).length;
  const waitingAfter = () => waiting().filter((reward) => findRewardPage(reward) > page()).length;
  const hasPremiumTier = () => props.track.hasPremium || props.track.premiumOffer !== undefined;
  return (
    <div
      class={styles['prizes']}
      style={{ '--reached': Math.min(1, Math.max(0, place(props.track.points) / BAR_WIDTH)) }}
    >
      <PrizeTiers hasPremium={hasPremiumTier()} />
      <span class={styles['bar']} />
      <PrizePoints points={shownPoints()} reachedPoints={props.track.points} place={place} />
      <ul class={styles['content']}>
        <For each={shownRewards()} keyed={({ id }) => id}>
          {(reward) => (
            <TrackPrize
              track={props.track}
              reward={reward()}
              place={place(reward().requiredPoints)}
              controls={props.controls}
              onUpgrade={props.onUpgrade}
            />
          )}
        </For>
      </ul>
      <PrizePages
        page={page()}
        pageCount={layout().pageCount}
        waitingBefore={waitingBefore()}
        waitingAfter={waitingAfter()}
        onTurn={setPage}
      />
    </div>
  );
};
