import type { AdoptionStatus, Announcements, DragonAdoption } from '@volt/world';
import { DRAGON_CLAIM } from './dragon-adoption-commands.ts';
import { createPanelApplier } from './packet-appliers.ts';

interface DragonAdoptionWorld {
  readonly announcements: Announcements;
  readonly dragonAdoption: DragonAdoption;
}

const STATUSES: Readonly<Record<number, AdoptionStatus>> = { 0: 'adopted', 1: 'adopted', 2: 'closed', 3: 'closed' };

export const applyDragonAdoptionPacket = createPanelApplier<DragonAdoptionWorld>({
  productClaimChecked: ({ dragonAdoption }, { claimName, isClaimed }) => {
    if (claimName === DRAGON_CLAIM) dragonAdoption.change(isClaimed ? 'adopted' : 'open');
  },
  productClaimAnswered: ({ announcements, dragonAdoption }, { answer, claimName }) => {
    if (claimName !== DRAGON_CLAIM) return;
    dragonAdoption.change(STATUSES[answer] ?? 'failed');
    announcements.add({ kind: 'arrived', news: { kind: 'dragonClaim', answer } });
  },
});
