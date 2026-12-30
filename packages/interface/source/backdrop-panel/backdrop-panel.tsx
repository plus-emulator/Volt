import { type BackdropTone, mixTone, readBackdrop } from '@volt/world';
import { createSignal, For } from 'solid-js';
import { followFurniture } from '../live-panels/follow-furniture.ts';
import type { LivePanelProps } from '../live-panels/live-panel-props.ts';
import { Panel } from '../panel/panel.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import { SliderField } from '../slider-field/slider-field.tsx';
import { writeHexColor } from '../write-color.ts';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './backdrop-panel.module.css';

const HIGHEST_TONE = 255;
const TONES: readonly (keyof BackdropTone)[] = ['hue', 'saturation', 'lightness'];

export const BackdropPanel = (props: LivePanelProps) => {
  const { settings, switchFurniture } = props.controls.contents;
  const furniture = followFurniture(props);
  const text = useWindowTexts();
  const [tone, setTone] = createSignal<BackdropTone>(() => readBackdrop(furniture()).tone);
  return (
    <Panel
      title={text('widget.backgroundcolor.title')}
      frame="light"
      rules={{ place: 'center' }}
      onClose={props.onClose}
    >
      <div class={styles['backdrop']}>
        <div class={styles['box']}>
          <div class={styles['preview']}>
            <p>{text('widget.backgroundcolor.info')}</p>
            <span class={styles['swatch']} style={{ '--tone': writeHexColor(mixTone(tone())) }} />
          </div>
          <For each={TONES}>
            {(name) => (
              <SliderField
                look="dimmer"
                title={text(`widget.backgroundcolor.${name}`)}
                value={tone()[name]}
                most={HIGHEST_TONE}
                onChange={(value) => setTone((current) => ({ ...current, [name]: value }))}
              />
            )}
          </For>
        </div>
        <div class={styles['buttons']}>
          <PushButton onPress={() => settings.changeBackdrop(props.furnitureId, tone())}>
            {text('widget.backgroundcolor.button.apply')}
          </PushButton>
          <PushButton onPress={() => switchFurniture(props.furnitureId)}>
            {text('widget.backgroundcolor.button.on')}
          </PushButton>
        </div>
      </div>
    </Panel>
  );
};
