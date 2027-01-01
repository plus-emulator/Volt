import type { Announcements, Player } from '@volt/world';
import { createPanelApplier } from './packet-appliers.ts';

interface ScratchWorld {
  readonly announcements: Announcements;
  readonly player: Player;
}

export const applyScratchRefusalPacket = createPanelApplier<ScratchWorld>({
  scratchRefused: ({ announcements, player }, { accountDays, requiredDays }) => {
    player.regainScratch();
    announcements.add({ kind: 'scratchRefused', accountDays, requiredDays });
  },
});
