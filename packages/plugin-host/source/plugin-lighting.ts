import type { LampSettings, RoomLighting } from '@volt/interface';
import { type Guard, isNumber, isRecordOf } from '@volt/plugin-api';
import type { PluginRun } from './plugin-run.ts';

const isFiniteNumber = (value: unknown): value is number => isNumber(value) && Number.isFinite(value);
const isNumberSet = (value: unknown): value is ReadonlySet<number> =>
  value instanceof Set && value.values().every(isNumber);

const isLampSettings: Guard<LampSettings> = isRecordOf<LampSettings>({
  lampTypes: isNumberSet,
  reversedLampTypes: isNumberSet,
  brightness: isFiniteNumber,
  reach: isFiniteNumber,
  dimming: isFiniteNumber,
});

export const createPluginLighting = (run: PluginRun, lighting: RoomLighting): RoomLighting => ({
  showLamps: ({ lampTypes, reversedLampTypes, ...strength }) => {
    const settings = { ...strength, lampTypes: new Set(lampTypes), reversedLampTypes: new Set(reversedLampTypes) };
    if (!isLampSettings(settings)) {
      throw new TypeError('Lamp light needs two sets of furniture types and a finite brightness, reach and dimming');
    }
    return run.keep(lighting.showLamps(settings));
  },
});
