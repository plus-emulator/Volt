import { type BackdropTone, mixTone, readBackdrop } from '@volt/world';
import { createSignal, For } from 'solid-js';
import { ButtonRow } from '../button-row/button-row.tsx';
import { LabelledField } from '../labelled-field/labelled-field.tsx';
import { followFurniture } from '../live-panels/follow-furniture.ts';
import type { LivePanelProps } from '../live-panels/live-panel-props.ts';
import { Panel } from '../panel/panel.tsx';
import { PanelBody } from '../panel-body/panel-body.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import { writeHexColor } from '../write-hex-color.ts';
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
    <Panel title="Background colour" onClose={props.onClose}>
      <PanelBody>
        <p>This colours everything around the room.</p>
        <div class={styles['swatch']} style={{ '--tone': writeHexColor(mixTone(tone())) }} />
        <For each={TONES}>
          {({ name, title }) => (
            <LabelledField title={title}>
              <input
                type="range"
                min="0"
                max={HIGHEST_TONE}
                value={tone()[name]}
                onInput={(event) => {
                  const { valueAsNumber } = event.currentTarget;
                  setTone((current) => ({ ...current, [name]: valueAsNumber }));
                }}
              />
            </LabelledField>
          )}
        </For>
        <ButtonRow>
          <PushButton onPress={() => switchFurniture(props.furnitureId)}>
            {readBackdrop(furniture()).isOn ? 'Switch off' : 'Switch on'}
          </PushButton>
          <PushButton onPress={() => settings.changeBackdrop(props.furnitureId, tone())}>Apply to the room</PushButton>
        </ButtonRow>
      </PanelBody>
    </Panel>
  );
};
