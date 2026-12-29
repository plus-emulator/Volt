import type { LinkAnswer, LinkOperation } from '@volt/world';

const SUCCESSES: Readonly<Record<LinkOperation, string>> = {
  choose: 'Connection saved.',
  create: 'Network created. Press Connect to use it.',
  rename: 'Network renamed.',
  delete: 'Network deleted. Its links are disconnected.',
  listConnections: '',
};

const PROBLEMS: ReadonlyMap<number, string> = new Map([
  [1, 'Only the owner of this furniture can change its link.'],
  [2, 'This network no longer exists.'],
  [3, 'Give the network a name.'],
  [4, 'You already have a network with this name.'],
  [5, 'Another link in this room uses this network already.'],
  [6, 'This network is not valid. Close this window and open it again.'],
  [7, 'This link is no longer in the room.'],
  [8, 'You have too many networks. Delete one first.'],
]);

export const describeLinkAnswer = (answer: LinkAnswer | undefined): string => {
  if (!answer) return '';
  if (answer.problem === 0) return SUCCESSES[answer.operation];
  return PROBLEMS.get(answer.problem) ?? 'The hotel did not accept that.';
};
