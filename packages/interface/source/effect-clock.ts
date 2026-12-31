import type { OwnedEffect } from '@volt/world';
import type { Accessor } from 'solid-js';
import { createCountdown } from './create-countdown.ts';
import type { WindowTextKey } from './window-text-keys/window-text-keys.ts';
import type { TextReader } from './window-texts.tsx';
import { writeDuration } from './write-duration.ts';

const SECONDS_PER_DAY = 86_400;

interface TimeLeftKeys {
  readonly days: WindowTextKey;
  readonly time: WindowTextKey;
}

interface EffectClock {
  readonly share: Accessor<number>;
  readonly describe: (readText: TextReader, keys: TimeLeftKeys) => string;
}

export const createEffectClock = (effect: Accessor<OwnedEffect>): EffectClock => {
  const secondsLeft = createCountdown(() => {
    const { endsAt, isPermanent } = effect();
    return isPermanent || endsAt === undefined ? undefined : endsAt - Date.now() + performance.now();
  });
  return {
    share: () => (effect().isPermanent ? 1 : Math.min(1, secondsLeft() / Math.max(1, effect().seconds))),
    describe: (readText, keys) => {
      const seconds = secondsLeft();
      if (effect().isPermanent) return readText('avatareditor.effects.active.permanent');
      return seconds > SECONDS_PER_DAY
        ? readText(keys.days, { days_left: Math.floor(seconds / SECONDS_PER_DAY) })
        : readText(keys.time, { time_left: writeDuration(seconds) });
    },
  };
};
