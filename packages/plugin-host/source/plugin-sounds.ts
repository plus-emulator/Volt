import type { PluginSounds } from '@volt/plugin-api';
import { type SoundCues, SoundOwner } from '@volt/world';
import type { PluginRun } from './plugin-run.ts';

export const createPluginSounds = (
  run: PluginRun,
  soundCues: SoundCues,
  locateFile: (path: string) => string,
): PluginSounds => {
  const owner = new SoundOwner();
  run.keep(() => owner.silence());
  return {
    play: (name) => soundCues.give({ kind: 'hotelSound', name, owner }),
    playFile: (path) => soundCues.give({ kind: 'file', url: locateFile(path), owner }),
  };
};
