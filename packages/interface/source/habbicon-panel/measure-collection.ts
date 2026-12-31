import { type Habbicon, type HabbiconSet, isOwnedHabbicon, type Price } from '@volt/world';

const isEarned = (habbicon: Habbicon): boolean => isOwnedHabbicon(habbicon) || habbicon.state === 'claimable';

export const countCollected = ({ habbicons }: HabbiconSet): number => habbicons.filter(isEarned).length;

export const hasPrice = ({ credits, points }: Price): boolean => credits > 0 || points > 0;

export const listMissing = ({ habbicons }: HabbiconSet): readonly Habbicon[] =>
  habbicons.filter((habbicon) => !isEarned(habbicon));

export const canBuySet = (set: HabbiconSet): boolean =>
  hasPrice(set.price) && listMissing(set).length > 0 && set.reward !== undefined && !isEarned(set.reward);

export const measureAlbum = (sets: readonly HabbiconSet[]) => {
  const rewards = sets.flatMap(({ reward }) => reward ?? []);
  const ownedRewards = rewards.filter(isOwnedHabbicon).length;
  const collectedBySet = sets.map(countCollected);
  return {
    owned: sets.flatMap(({ habbicons }) => habbicons).filter(isOwnedHabbicon).length + ownedRewards,
    completedSets: sets.filter((set) => set.habbicons.length > 0 && listMissing(set).length === 0).length,
    collected: collectedBySet.reduce((sum, count) => sum + count, ownedRewards),
    total: sets.reduce((sum, { habbicons }) => sum + habbicons.length, rewards.length),
  };
};
