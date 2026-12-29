import type { Avatar, BlockList } from '@volt/world';
import { followSource } from '../follow-source.ts';

export const followBlocked = (blockList: BlockList): ((avatar: Avatar) => boolean) => {
  const blockedIds = followSource(blockList, (source) => source.blockedIds);
  return ({ accountId, kind }) => kind === 'player' && blockedIds().has(accountId);
};
