import type { WindowTextKey } from '../window-text-keys/window-text-keys.ts';

export const REWARD_KEYS: ReadonlyMap<number, WindowTextKey> = new Map([
  [0, 'quests.completed.reward.0'],
  [1, 'quests.completed.reward.1'],
  [2, 'quests.completed.reward.2'],
  [4, 'quests.completed.reward.4'],
  [101, 'quests.completed.reward.101'],
  [103, 'quests.completed.reward.103'],
]);

export const SHOP_LINK_KEYS: ReadonlyMap<number, WindowTextKey> = new Map([
  [1, 'quests.completed.cataloglink.1'],
  [4, 'quests.completed.cataloglink.4'],
  [101, 'quests.completed.cataloglink.101'],
  [103, 'quests.completed.cataloglink.103'],
]);
