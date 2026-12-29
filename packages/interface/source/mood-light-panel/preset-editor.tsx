import type { MoodLightPreset } from '@volt/world';
import { For } from 'solid-js';
import { CheckField } from '../check-field/check-field.tsx';
import { ColorChoice, type ColorOption } from '../color-choice/color-choice.tsx';
import { LabelledField } from '../labelled-field/labelled-field.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import styles from './mood-light-panel.module.css';

interface PresetEditorProps {
  readonly presets: readonly MoodLightPreset[];
  readonly preset: MoodLightPreset;
  readonly onChange: (preset: MoodLightPreset) => void;
  readonly onApply: () => void;
}

const DIMMEST = 76;
const BRIGHTEST = 255;
const COLOR_DIGITS = 6;
const LIGHT_COLORS: readonly ColorOption[] = [
  { name: 'Cyan', hexCode: '74f5f5' },
  { name: 'Blue', hexCode: '0053f7' },
  { name: 'Pink', hexCode: 'e759de' },
  { name: 'Red', hexCode: 'ea4532' },
  { name: 'Yellow', hexCode: 'f2f851' },
  { name: 'Green', hexCode: '82f349' },
  { name: 'Grey', hexCode: '000000' },
];

export const PresetEditor = (props: PresetEditorProps) => (
  <>
    <div class={styles['presets']}>
      <For each={props.presets}>
        {(preset) => (
          <PushButton isPressed={preset.number === props.preset.number} onPress={() => props.onChange(preset)}>
            Preset {preset.number}
          </PushButton>
        )}
      </For>
    </div>
    <ColorChoice
      options={LIGHT_COLORS}
      chosenCode={props.preset.color.toString(16).padStart(COLOR_DIGITS, '0')}
      onChoose={(hexCode) => props.onChange({ ...props.preset, color: Number.parseInt(hexCode, 16) })}
    />
    <LabelledField title="Brightness">
      <input
        type="range"
        min={DIMMEST}
        max={BRIGHTEST}
        value={props.preset.intensity}
        onInput={(event) => props.onChange({ ...props.preset, intensity: event.currentTarget.valueAsNumber })}
      />
    </LabelledField>
    <CheckField
      title="Colour only the walls and the floor"
      isChecked={props.preset.isForSurfacesOnly}
      onChange={(isForSurfacesOnly) => props.onChange({ ...props.preset, isForSurfacesOnly })}
    />
    <PushButton onPress={props.onApply}>Apply to the room</PushButton>
  </>
);
