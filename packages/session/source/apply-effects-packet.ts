import type { Effects } from '@volt/world';
import { addSeconds } from './add-seconds.ts';
import type { PacketAppliers, PacketByKind } from './packet-appliers.ts';

const NOT_STARTED = -1;

const EFFECTS_PACKET_APPLIERS: PacketAppliers<Effects> = {
  effectsListed: (effects, packet) =>
    effects.list(
      packet.effects.map(({ duration, effectId, isPermanent, quantity, secondsLeft }) => ({
        id: effectId,
        seconds: duration,
        isPermanent,
        unusedCount: quantity,
        endsAt: secondsLeft === NOT_STARTED ? undefined : addSeconds(Date.now(), secondsLeft),
      })),
    ),
  effectAdded: (effects, { duration, effectId, isPermanent }) =>
    effects.add({ id: effectId, isPermanent, seconds: duration }),
  effectStarted: (effects, { duration, effectId }) => effects.start(effectId, addSeconds(Date.now(), duration)),
  effectExpired: (effects, { effectId }) => effects.expire(effectId),
};

export const applyEffectsPacket = <Kind extends keyof PacketByKind>(
  effects: Effects,
  kind: Kind,
  packet: PacketByKind[Kind],
): void => EFFECTS_PACKET_APPLIERS[kind]?.(effects, packet, performance.now());
