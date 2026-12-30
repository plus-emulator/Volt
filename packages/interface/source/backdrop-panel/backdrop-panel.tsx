import { type BackdropTone, mixTone, readBackdrop } from '@volt/world';
import { createSignal, For } from 'solid-js';
import { followFurniture } from '../live-panels/follow-furniture.ts';
import type { LivePanelProps } from '../live-panels/live-panel-props.ts';
import { Panel } from '../panel/panel.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import { SliderField } from '../slider-field/slider-field.tsx';
import { writeHexColor } from '../write-color.ts';
import styles from './backdrop-panel.module.css';

const HIGHEST_TONE = 255;
const TONES: readonly { readonly name: keyof BackdropTone; readonly title: string }[] = [
  { name: 'hue', title: 'Hue' },
  { name: 'saturation', title: 'Saturation' },
  { name: 'lightness', title: 'Lightness' },
];

export const BackdropPanel = (props: LivePanelProps) => {
  const { settings, switchFurniture } = props.controls.contents;
  const furniture = followFurniture(props);
  const [tone, setTone] = createSignal<BackdropTone>(() => readBackdrop(furniture()).tone);
  return (
    <Panel title="Background colour" frame="light" rules={{ place: 'center' }} onClose={props.onClose}>
      <div class={styles['backdrop']}>
        <div class={styles['box']}>
          <div class={styles['preview']}>
            <p>This colours everything around the room.</p>
            <span class={styles['swatch']} style={{ '--tone': writeHexColor(mixTone(tone())) }} />
          </div>
          <For each={TONES}>
            {({ name, title }) => (
              <SliderField
                title={title}
                value={tone()[name]}
                most={HIGHEST_TONE}
                onChange={(value) => setTone((current) => ({ ...current, [name]: value }))}
              />
            )}
          </For>
        </div>
        <div class={styles['buttons']}>
          <PushButton isMainAction onPress={() => settings.changeBackdrop(props.furnitureId, tone())}>
            Apply to the room
          </PushButton>
          <PushButton onPress={() => switchFurniture(props.furnitureId)}>
            {readBackdrop(furniture()).isOn ? 'Switch off' : 'Switch on'}
          </PushButton>
        </div>
      </div>
    </Panel>
  );
};
