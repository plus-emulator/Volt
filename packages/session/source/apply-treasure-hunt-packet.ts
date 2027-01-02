import type { Announcements, TreasureHuntNews } from '@volt/world';
import { createPanelApplier } from './packet-appliers.ts';

const announce = (announcements: Announcements, news: TreasureHuntNews): void =>
  announcements.add({ kind: 'treasureHunt', news });

export const applyTreasureHuntPacket = createPanelApplier<Announcements>({
  treasureHuntAdvanced: (announcements, { foundCount, huntName, isFinished, treasureCount }) =>
    announce(
      announcements,
      isFinished ? { kind: 'finished', huntName } : { kind: 'advanced', huntName, foundCount, treasureCount },
    ),
  treasureHuntRefused: (announcements, { huntName, requiredLevel, requiredMemberLevel }) =>
    announce(announcements, { kind: 'refused', huntName, requiredLevel, requiredMemberLevel }),
  treasureHuntWon: (announcements, { figure, huntName, name }) =>
    announce(announcements, { kind: 'won', huntName, playerName: name, figure }),
});
