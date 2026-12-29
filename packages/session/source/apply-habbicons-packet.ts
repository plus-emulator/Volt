import type { Habbicon as HabbiconEntry, HabbiconSet as SetEntry } from '@volt/protocol';
import type { Habbicon, Habbicons, HabbiconSet, HabbiconState } from '@volt/world';
import { createPanelApplier } from './packet-appliers.ts';

const HABBICON_STATES: readonly HabbiconState[] = ['missing', 'claimable', 'owned', 'favourite', 'locked', 'onlyInSet'];
const NO_PRICE = { credits: 0, points: 0, pointsType: 0 };

const readState = (state: number): HabbiconState => HABBICON_STATES[state] ?? 'locked';

const readHabbicon = ({ credits, id, points, pointsType, state }: HabbiconEntry): Habbicon => ({
  id,
  state: readState(state),
  price: { credits, points, pointsType },
});

const readSet = ({
  code,
  credits,
  habbicons,
  id,
  points,
  pointsType,
  rewardId,
  rewardState,
}: SetEntry): HabbiconSet => ({
  id,
  code,
  price: { credits, points, pointsType },
  habbicons: habbicons.map(readHabbicon),
  reward: rewardId > 0 ? { id: rewardId, state: readState(rewardState), price: NO_PRICE } : undefined,
});

export const applyHabbiconsPacket = createPanelApplier<Habbicons>({
  habbiconsListed: (habbicons, { sets }) => habbicons.listSets(sets.map(readSet)),
  ownHabbiconsListed: (habbicons, packet) =>
    habbicons.update(new Map(packet.habbicons.map(({ id, state }) => [id, readState(state)])), packet.recentIds),
});
