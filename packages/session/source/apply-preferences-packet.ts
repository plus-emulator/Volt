import { ONLINE_NOTICES, type Preferences } from '@volt/world';
import type { PacketAppliers, PacketByKind } from './packet-appliers.ts';

const PREFERENCES_PACKET_APPLIERS: PacketAppliers<Preferences> = {
  preferencesListed: (preferences, packet) => {
    const { furnitureVolume, hotelVolume, isIgnoringInvitations, musicVolume, onlineNotice, wiredVolume } = packet;
    preferences.changeVolumes({
      hotel: hotelVolume,
      furniture: furnitureVolume,
      music: musicVolume,
      wired: wiredVolume < 0 ? furnitureVolume : wiredVolume,
    });
    preferences.ignoreInvitations(isIgnoringInvitations);
    preferences.chooseOnlineNotice(ONLINE_NOTICES[onlineNotice] ?? 'everyone');
  },
};

export const applyPreferencesPacket = <Kind extends keyof PacketByKind>(
  preferences: Preferences,
  kind: Kind,
  packet: PacketByKind[Kind],
): void => PREFERENCES_PACKET_APPLIERS[kind]?.(preferences, packet, performance.now());
