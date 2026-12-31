import { type MoodLightContent, type MoodLightPreset, readMoodLight, type Room } from '@volt/world';
import { createEffect, createMemo, createSignal, onCleanup, Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import type { ContentsControls } from '../contents-controls.ts';
import { followSource } from '../follow-source.ts';
import { LookButton } from '../look-button/look-button.tsx';
import { Panel } from '../panel/panel.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './mood-light-panel.module.css';
import { PresetEditor } from './preset-editor.tsx';

interface MoodLightPanelProps {
  readonly moodLight: MoodLightContent;
  readonly room: Room;
  readonly controls: ContentsControls;
}

export const MoodLightPanel = (props: MoodLightPanelProps) => {
  const furnitureState = followSource(
    props.room,
    (room) => room.wallFurniture.get(props.moodLight.furnitureId)?.state ?? '',
  );
  const isOn = createMemo(() => readMoodLight(furnitureState())?.isOn ?? false);
  const [presets, setPresets] = createSignal(() => props.moodLight.presets);
  const [chosenNumber, setChosenNumber] = createSignal(() => props.moodLight.presetNumber);
  const draft = createMemo(() => presets().find(({ number }) => number === chosenNumber()));
  const changePreset = (changed: MoodLightPreset): void => {
    setPresets((current) => current.map((preset) => (preset.number === changed.number ? changed : preset)));
  };
  const { changeMoodLight, contents, previewMoodLight, switchMoodLight } = props.controls;
  const text = useWindowTexts();
  createEffect(() => (isOn() ? draft() : undefined), previewMoodLight);
  onCleanup(() => previewMoodLight(undefined));
  const applyDraft = (): void => {
    const preset = draft();
    if (preset) changeMoodLight(preset);
  };
  return (
    <Panel title={text('widget.dimmer.title')} frame="blue" onClose={contents.close}>
      <div class={styles['light']}>
        <Show
          when={isOn() && draft()}
          fallback={
            <p class={styles['darkness']}>
              <ArtIcon name="light-switched-off" title="" />
              {text('widget.dimmer.info.off')}
            </p>
          }
        >
          {(preset) => (
            <PresetEditor presets={presets()} preset={preset()} onChoose={setChosenNumber} onChange={changePreset} />
          )}
        </Show>
        <div class={styles['buttons']}>
          <LookButton look="plain" isDisabled={!isOn()} onPress={applyDraft}>
            {text('widget.dimmer.button.apply')}
          </LookButton>
          <LookButton look="plain" onPress={switchMoodLight}>
            {text(isOn() ? 'widget.dimmer.button.off' : 'widget.dimmer.button.on')}
          </LookButton>
        </div>
      </div>
    </Panel>
  );
};
