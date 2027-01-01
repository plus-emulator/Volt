import type { Room, TransactionReward, WiredChests } from '@volt/world';
import { type Accessor, createSignal } from 'solid-js';

interface RewardWindow {
  readonly reward: TransactionReward;
  readonly slot: number;
  readonly calls: number;
}

export interface RewardWindows {
  readonly opened: Accessor<readonly RewardWindow[]>;
  readonly open: (reward: TransactionReward) => void;
  readonly close: (reward: TransactionReward) => void;
}

const MOST_WINDOWS = 10;

const addWindow = (opened: readonly RewardWindow[], reward: TransactionReward): readonly RewardWindow[] => {
  if (opened.some((known) => known.reward === reward)) {
    return opened.map((known) => (known.reward === reward ? { ...known, calls: known.calls + 1 } : known));
  }
  const kept = opened.slice(-(MOST_WINDOWS - 1));
  const last = kept.at(-1);
  return [...kept, { reward, slot: last ? (last.slot + 1) % MOST_WINDOWS : 0, calls: 0 }];
};

export const createRewardWindows = (room: Room, chests: WiredChests): RewardWindows => {
  const [opened, setOpened] = createSignal<readonly RewardWindow[]>([]);
  const open = (reward: TransactionReward): void => {
    setOpened((known) => addWindow(known, reward));
  };
  let knownNews = chests.content.news;
  chests.subscribe(() => {
    const { news } = chests.content;
    if (news !== knownNews && news?.kind === 'rewarded' && news.reward.isShownAtOnce) open(news.reward);
    knownNews = news;
  });
  room.subscribe(({ kind }) => {
    if (kind === 'cleared') setOpened([]);
  });
  return {
    opened,
    open,
    close: (reward) => {
      setOpened((known) => known.filter((shown) => shown.reward !== reward));
    },
  };
};
