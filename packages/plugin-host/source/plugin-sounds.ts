import type { PluginSounds } from '@volt/plugin-api';
import { type SoundCues, SoundOwner } from '@volt/world';
import type { PluginRun } from './plugin-run.ts';

const ECHO_MILLISECONDS = 1000;

export const createPluginSounds = (
  run: PluginRun,
  soundCues: SoundCues,
  locateFile: (path: string) => string,
): PluginSounds => {
  const owner = new SoundOwner();
  const lastHeardAt = new Map<string, number>();
  run.keep(() => owner.silence());
  const isEcho = (name: string): boolean =>
    performance.now() - (lastHeardAt.get(name) ?? Number.NEGATIVE_INFINITY) < ECHO_MILLISECONDS;
  run.keep(
    soundCues.subscribe((cue) => {
      if (cue.kind !== 'hotelSound') return;
      for (const name of lastHeardAt.keys()) if (!isEcho(name)) lastHeardAt.delete(name);
      lastHeardAt.set(cue.name, performance.now());
    }),
  );
  return {
    play: (name) => {
      if (!isEcho(name)) soundCues.give({ kind: 'hotelSound', name, owner });
    },
    playFile: (path) => soundCues.give({ kind: 'file', url: locateFile(path), owner }),
  };
};
