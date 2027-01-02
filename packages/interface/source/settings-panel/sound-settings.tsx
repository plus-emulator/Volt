import type { SoundChannel } from '@volt/world';
import { For } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { followSource } from '../follow-source.ts';
import { loadPanelArt } from '../panel-art.ts';
import type { PreferenceControls } from '../preference-controls.ts';
import type { WindowTextKey } from '../window-text-keys/window-text-keys.ts';
import { useWindowTexts } from '../window-texts.tsx';
import { SettingsFrame } from './settings-frame.tsx';
import styles from './sound-settings.module.css';

interface SoundSettingsProps {
  readonly controls: PreferenceControls;
  readonly onClose: () => void;
}

interface SoundRowProps {
  readonly title: string;
  readonly volume: number;
  readonly onChange: (volume: number) => void;
  readonly onSettle: () => void;
}

const LOUDEST_VOLUME = 100;
const CHANNELS: readonly (readonly [SoundChannel, WindowTextKey])[] = [
  ['hotel', 'widget.memenu.settings.volume.ui'],
  ['furniture', 'widget.memenu.settings.volume.furni'],
  ['music', 'widget.memenu.settings.volume.trax'],
  ['wired', 'widget.memenu.settings.volume.wired'],
];

const SoundRow = (props: SoundRowProps) => {
  const readText = useWindowTexts();
  const isSilent = () => props.volume === 0;
  const jumpTo = (volume: number): void => {
    props.onChange(volume);
    props.onSettle();
  };
  return (
    <div class={styles['row']}>
      <span class={styles['title']}>{props.title}</span>
      <button
        class={styles['edge']}
        type="button"
        data-chosen={isSilent() ? '' : undefined}
        aria-label={`${props.title}: ${readText('memenu.settings.audio.mute')}`}
        onClick={() => jumpTo(0)}
      >
        <ArtIcon name={isSilent() ? 'sounds-off-chosen' : 'sounds-off'} title="" />
      </button>
      <input
        class={styles['slider']}
        type="range"
        aria-label={props.title}
        min="0"
        max={LOUDEST_VOLUME}
        value={props.volume}
        onInput={(event) => props.onChange(event.currentTarget.valueAsNumber)}
        onChange={() => props.onSettle()}
      />
      <button
        class={styles['edge']}
        type="button"
        data-chosen={isSilent() ? undefined : ''}
        aria-label={`${props.title}: ${readText('memenu.settings.audio.max')}`}
        onClick={() => jumpTo(LOUDEST_VOLUME)}
      >
        <ArtIcon name={isSilent() ? 'sounds-on' : 'sounds-on-chosen'} title="" />
      </button>
    </div>
  );
};

export const SoundSettings = (props: SoundSettingsProps) => {
  loadPanelArt('sound-settings');
  const { commands, preferences } = props.controls;
  const volumes = followSource(preferences, (source) => source.volumes);
  const readText = useWindowTexts();
  return (
    <SettingsFrame name="sound" title={readText('widget.memenu.settings.title')} onClose={props.onClose}>
      <p class={styles['subject']}>{readText('widget.memenu.settings.volume')}</p>
      <For each={CHANNELS}>
        {([channel, titleKey]) => (
          <SoundRow
            title={readText(titleKey)}
            volume={volumes()[channel]}
            onChange={(volume) => commands.changeVolumes({ [channel]: volume })}
            onSettle={commands.saveVolumes}
          />
        )}
      </For>
    </SettingsFrame>
  );
};
