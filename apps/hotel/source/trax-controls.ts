import type { WiredControls } from '@volt/interface';
import { SoundOwner } from '@volt/world';
import { createFurnitureFinder } from './furniture-names.ts';
import type { ControlSources } from './hotel-controls.ts';

export const createTraxControls = ({
  artSources,
  loadDescriber,
  settings,
  world,
}: ControlSources): Pick<WiredControls, 'loadTraxPacks' | 'playTraxSample'> => ({
  loadTraxPacks: async () => {
    const [describe, find] = [await loadDescriber(), createFurnitureFinder(await artSources.names)];
    return (pack) => {
      const furniture = find(`sound_set_${pack}`);
      return furniture ? describe(furniture) : { title: '', iconUrl: '' };
    };
  },
  playTraxSample: (sampleId) => {
    const owner = new SoundOwner();
    world.soundCues.give({ kind: 'file', url: `${settings.sampleUrl}/sound_machine_sample_${sampleId}.mp3`, owner });
    return () => owner.silence();
  },
});
