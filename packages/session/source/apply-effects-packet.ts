import type { Effects } from '@volt/world';
import { addSeconds } from './add-seconds.ts';
import { createApplier } from './packet-appliers.ts';

const NOT_STARTED = -1;

export const applyEffectsPacket = createApplier<Effects>({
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
});
