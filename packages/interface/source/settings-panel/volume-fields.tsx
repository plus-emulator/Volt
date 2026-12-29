import type { SoundChannel } from '@volt/world';
import { For } from 'solid-js';
import { followSource } from '../follow-source.ts';
import type { PreferenceControls } from '../preference-controls.ts';
import styles from './volume-fields.module.css';

interface VolumeFieldsProps {
  readonly controls: PreferenceControls;
}

const LOUDEST_VOLUME = 100;
const CHANNELS: readonly { readonly name: SoundChannel; readonly title: string }[] = [
  { name: 'hotel', title: 'Hotel' },
  { name: 'furniture', title: 'Furniture' },
  { name: 'music', title: 'Music' },
  { name: 'wired', title: 'Wired' },
];

export const VolumeFields = (props: VolumeFieldsProps) => {
  const { preferences, saveVolumes } = props.controls;
  const volumes = followSource(preferences, (source) => source.volumes);
  return (
    <For each={CHANNELS}>
      {({ name, title }) => (
        <label class={styles['field']}>
          {title}
          <input
            type="range"
            min="0"
            max={LOUDEST_VOLUME}
            value={volumes()[name]}
            onInput={(event) => preferences.changeVolumes({ [name]: event.currentTarget.valueAsNumber })}
            onChange={saveVolumes}
          />
          <output class={styles['volume']}>{volumes()[name] === 0 ? 'Off' : `${volumes()[name]}%`}</output>
        </label>
      )}
    </For>
  );
};
