import type { RaidProtectionDescribedPacket } from '@volt/protocol';
import type { RaidProtection, RaidReport } from '@volt/world';
import { createPanelApplier } from './packet-appliers.ts';
import { RAID_ACTIONS, RAID_SAVE_ANSWERS, RAID_SENSITIVITIES } from './raid-protection-numbers.ts';

const MILLISECONDS_PER_SECOND = 1000;

const readReport = ({
  isRaidActive,
  lastRaidTime,
  roomId,
  ...settings
}: Omit<RaidProtectionDescribedPacket, 'kind'>): RaidReport => ({
  roomId,
  settings: {
    isEnabled: settings.isEnabled,
    sensitivity: RAID_SENSITIVITIES[settings.sensitivity] ?? 'medium',
    action: RAID_ACTIONS[settings.action] ?? 'ban',
    banSeconds: settings.banSeconds,
    isGuardEnabled: settings.isGuardEnabled,
    guardSeconds: settings.guardSeconds,
    guardSensitivity: RAID_SENSITIVITIES[settings.guardSensitivity] ?? 'medium',
  },
  isRaidActive,
  lastRaidAt: lastRaidTime > 0 ? lastRaidTime * MILLISECONDS_PER_SECOND : undefined,
});

export const applyRaidProtectionPacket = createPanelApplier<RaidProtection>({
  raidProtectionDescribed: (raidProtection, packet) => raidProtection.describe(readReport(packet)),
  raidProtectionAnswered: (raidProtection, packet) =>
    raidProtection.answer(readReport(packet), RAID_SAVE_ANSWERS[packet.result] ?? 'failed'),
});
