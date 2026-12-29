import type { AdoptionStatus, DragonAdoption } from '@volt/world';
import { DRAGON_CLAIM } from './dragon-adoption-commands.ts';
import { createPanelApplier } from './packet-appliers.ts';

const STATUSES: Readonly<Record<number, AdoptionStatus>> = { 0: 'adopted', 1: 'adopted', 2: 'closed', 3: 'closed' };

export const applyDragonAdoptionPacket = createPanelApplier<DragonAdoption>({
  productClaimChecked: (adoption, { claimName, isClaimed }) => {
    if (claimName === DRAGON_CLAIM) adoption.change(isClaimed ? 'adopted' : 'open');
  },
  productClaimAnswered: (adoption, { answer, claimName }) => {
    if (claimName === DRAGON_CLAIM) adoption.change(STATUSES[answer] ?? 'failed');
  },
});
