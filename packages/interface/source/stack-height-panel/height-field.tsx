import { createSignal } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { LookButton } from '../look-button/look-button.tsx';
import { NumberInput } from '../number-field/number-input.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './height-editor.module.css';

interface HeightFieldProps {
  readonly title: string;
  readonly height: number;
  readonly onChange: (height: number) => void;
  readonly onNudge: (isDown: boolean) => void;
}

const SLIDER_TOP = 10;
const HIGHEST_STACK = 40;
const SLIDER_STEP = 0.05;
const EXACT_STEP = 0.01;
const HEIGHT_DIGITS = 2;

const roundHeight = (height: number): number => Number(height.toFixed(HEIGHT_DIGITS));

export const HeightField = (props: HeightFieldProps) => {
  const [draft, setDraft] = createSignal(() => roundHeight(props.height));
  const text = useWindowTexts();
  return (
    <div class={styles['height']}>
      <div class={styles['nudges']}>
        <LookButton look="etched" label={text('widget.custom.height.move_up')} onPress={() => props.onNudge(false)}>
          <ArtIcon name="arrow-up" title="↑" />
        </LookButton>
        <LookButton look="etched" label={text('widget.custom.height.move_down')} onPress={() => props.onNudge(true)}>
          <ArtIcon name="arrow-down" title="↓" />
        </LookButton>
      </div>
      <input
        class={styles['slider']}
        type="range"
        aria-label={props.title}
        min={0}
        max={SLIDER_TOP}
        step={SLIDER_STEP}
        value={draft()}
        onInput={(event) => setDraft(event.currentTarget.valueAsNumber)}
        onChange={(event) => props.onChange(event.currentTarget.valueAsNumber)}
      />
      <NumberInput
        label={props.title}
        least={0}
        most={HIGHEST_STACK}
        step={EXACT_STEP}
        value={draft()}
        onChange={(height) => {
          setDraft(height);
          props.onChange(height);
        }}
      />
    </div>
  );
};
