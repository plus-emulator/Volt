import { type BackdropTone, findTone, mixTone } from '@volt/world';
import { For } from 'solid-js';
import { useEtchedField } from '../etched-field/use-etched-field.ts';
import { loadPanelArt } from '../panel-art.ts';
import { readHexColor } from '../read-hex-color.ts';
import { SliderField } from '../slider-field/slider-field.tsx';
import { TextField } from '../text-field/text-field.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import { writeHexColor } from '../write-color.ts';
import styles from './backdrop-panel.module.css';

export interface ToneDraft {
  readonly tone: BackdropTone;
  readonly typedColor?: string;
}

interface ToneFieldsProps {
  readonly draft: ToneDraft;
  readonly onChange: (draft: ToneDraft) => void;
}

const HIGHEST_TONE = 255;
const LONGEST_HEX_COLOR = 7;
const TONES: readonly (keyof BackdropTone)[] = ['hue', 'saturation', 'lightness'];

export const ToneFields = (props: ToneFieldsProps) => {
  const text = useWindowTexts();
  loadPanelArt('etched-box');
  const etchedField = useEtchedField();
  const hexColor = () => writeHexColor(mixTone(props.draft.tone));
  const typeColor = (typedColor: string): void => {
    const color = readHexColor(typedColor);
    props.onChange({ tone: color === undefined ? props.draft.tone : findTone(color), typedColor });
  };
  return (
    <div class={styles['box']}>
      <div class={styles['preview']}>
        <p>{text('widget.backgroundcolor.info')}</p>
        <span class={styles['swatch']} style={{ '--tone': hexColor() }} />
      </div>
      <For each={TONES}>
        {(name) => (
          <SliderField
            look="dimmer"
            title={text(`widget.backgroundcolor.${name}`)}
            value={props.draft.tone[name]}
            most={HIGHEST_TONE}
            onChange={(value) => props.onChange({ tone: { ...props.draft.tone, [name]: value } })}
          />
        )}
      </For>
      <div class={[styles['hexColor'], etchedField]}>
        <span>Hex color</span>
        <TextField
          type="text"
          label="Hex color"
          hint=""
          text={props.draft.typedColor ?? hexColor().toUpperCase()}
          longestText={LONGEST_HEX_COLOR}
          onInput={typeColor}
        />
      </div>
    </div>
  );
};
