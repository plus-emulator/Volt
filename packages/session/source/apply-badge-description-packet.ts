import { type Badges, findBadgeRarity } from '@volt/world';
import { createPanelApplier } from './packet-appliers.ts';

export const applyBadgeDescriptionPacket = createPanelApplier<Badges>({
  badgeDescribed: (badges, { code, ownerCount, rarity }) =>
    badges.describe({ code, ownerCount, rarity: findBadgeRarity(rarity) }),
});
