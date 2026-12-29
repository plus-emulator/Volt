import type { MoodLightPreset } from '@volt/world';
import { CheckField } from '../check-field/check-field.tsx';
import { ColorChoice, type ColorOption } from '../color-choice/color-choice.tsx';
import { SliderField } from '../slider-field/slider-field.tsx';
import { TabBar } from '../tab-bar/tab-bar.tsx';

interface PresetEditorProps {
  readonly presets: readonly MoodLightPreset[];
  readonly preset: MoodLightPreset;
  readonly onChange: (preset: MoodLightPreset) => void;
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

export const PresetEditor = (props: PresetEditorProps) => {
  const choosePreset = (chosenNumber: number): void => {
    const chosen = props.presets.find(({ number }) => number === chosenNumber);
    if (chosen) props.onChange(chosen);
  };
  return (
    <>
      <TabBar
        tabs={props.presets.map(({ number }) => ({ value: number, title: `Preset ${number}` }))}
        chosen={props.preset.number}
        onChoose={choosePreset}
      />
      <ColorChoice
        options={LIGHT_COLORS}
        chosenCode={props.preset.color.toString(16).padStart(COLOR_DIGITS, '0')}
        onChoose={(hexCode) => props.onChange({ ...props.preset, color: Number.parseInt(hexCode, 16) })}
      />
      <SliderField
        title="Brightness"
        value={props.preset.intensity}
        least={DIMMEST}
        most={BRIGHTEST}
        onChange={(intensity) => props.onChange({ ...props.preset, intensity })}
      />
      <CheckField
        title="Colour only the walls and the floor"
        isChecked={props.preset.isForSurfacesOnly}
        onChange={(isForSurfacesOnly) => props.onChange({ ...props.preset, isForSurfacesOnly })}
      />
    </>
  );
};
