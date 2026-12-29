import type { Preferences } from '@volt/world';
import type { PacketAppliers, PacketByKind } from './packet-appliers.ts';

const PREFERENCES_PACKET_APPLIERS: PacketAppliers<Preferences> = {
  preferencesListed: (
    preferences,
    { furnitureVolume, hotelVolume, isIgnoringInvitations, musicVolume, wiredVolume },
  ) => {
    preferences.changeVolumes({
      hotel: hotelVolume,
      furniture: furnitureVolume,
      music: musicVolume,
      wired: wiredVolume < 0 ? furnitureVolume : wiredVolume,
    });
    preferences.ignoreInvitations(isIgnoringInvitations);
  },
};

export const applyPreferencesPacket = <Kind extends keyof PacketByKind>(
  preferences: Preferences,
  kind: Kind,
  packet: PacketByKind[Kind],
): void => PREFERENCES_PACKET_APPLIERS[kind]?.(preferences, packet, performance.now());
