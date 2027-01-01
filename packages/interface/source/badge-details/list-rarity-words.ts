import type { Badge } from '@volt/world';
import type { TextReader } from '../window-texts.tsx';

const UNCOUNTED_OWNERS = 1000;

export const listRarityWords = ({ ownerCount, rarity }: Badge, readText: TextReader): readonly string[] => {
  const name = readText('badge.rarity.badge', { rarity: readText(`badge.rarity.${rarity}`) });
  const isCounted = ownerCount > 0 && ownerCount < UNCOUNTED_OWNERS;
  return isCounted ? [name, readText('badge.owner_count', { count: ownerCount })] : [name];
};
