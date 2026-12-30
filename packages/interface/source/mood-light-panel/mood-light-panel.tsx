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
  const applyDraft = (): void => {
    const preset = draft();
    if (preset) changeMoodLight(preset);
  };
  return (
    <Panel title="Mood light" frame="blue" onClose={contents.close}>
      <div class={styles['light']}>
        <Show
          when={isOn() && draft()}
          fallback={
            <p class={styles['darkness']}>
              <ArtIcon name="light-switched-off" title="" />
              The mood light is off. Switch it on to choose the light of your room.
            </p>
          }
        >
          {(preset) => (
            <>
              <PresetEditor presets={props.moodLight.presets} preset={preset()} onChange={setDraft} />
              <p class={styles['hint']}>Only you see this light until you apply it to the room.</p>
            </>
          )}
        </Show>
        <div class={styles['buttons']}>
          <PushButton isMainAction isDisabled={!isOn()} onPress={applyDraft}>
            Apply to the room
          </PushButton>
          <PushButton onPress={switchMoodLight}>{isOn() ? 'Switch off' : 'Switch on'}</PushButton>
        </div>
      </div>
    </Panel>
  );
};
