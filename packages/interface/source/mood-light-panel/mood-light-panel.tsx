import { type MoodLightContent, type MoodLightPreset, readMoodLight, type Room } from '@volt/world';
import { createEffect, createMemo, createSignal, onCleanup, Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import type { ContentsControls } from '../contents-controls.ts';
import { followSource } from '../follow-source.ts';
import { Panel } from '../panel/panel.tsx';
import { PushButton } from '../push-button/push-button.tsx';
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
  const [draft, setDraft] = createSignal<MoodLightPreset | undefined>(() =>
    props.moodLight.presets.find(({ number }) => number === props.moodLight.presetNumber),
  );
  const { changeMoodLight, contents, previewMoodLight, switchMoodLight } = props.controls;
  createEffect(() => (isOn() ? draft() : undefined), previewMoodLight);
  onCleanup(() => previewMoodLight(undefined));
  return (
    <Panel title="Mood light" onClose={contents.close}>
      <div class={styles['light']}>
        <Show
          when={isOn() && draft()}
          fallback={
            <p class={styles['darkness']}>
              <ArtIcon name="light-switched-off" title="" />
              The light is off.
            </p>
          }
        >
          {(preset) => <PresetEditor presets={props.moodLight.presets} preset={preset()} onChange={setDraft} />}
        </Show>
        <div class={styles['buttons']}>
          <Show when={isOn() && draft()}>
            {(preset) => (
              <PushButton isMainAction onPress={() => changeMoodLight(preset())}>
                Apply to the room
              </PushButton>
            )}
          </Show>
          <PushButton onPress={switchMoodLight}>{isOn() ? 'Switch off' : 'Switch on'}</PushButton>
        </div>
      </div>
    </Panel>
  );
};
