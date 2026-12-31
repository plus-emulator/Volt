import { ArtIcon } from '../art-icon/art-icon.tsx';
import { useEtchedField } from '../etched-field/use-etched-field.ts';
import { LookButton } from '../look-button/look-button.tsx';
import { NumberInput } from '../number-field/number-input.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import { createHeightDrag } from './create-height-drag.ts';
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

export const HeightField = (props: HeightFieldProps) => {
  const { drag, release, settle, shownHeight } = createHeightDrag(
    () => props.height,
    (height) => props.onChange(height),
  );
  const text = useWindowTexts();
  const etchedField = useEtchedField();
  return (
    <div class={[styles['height'], etchedField]}>
      <div class={styles['nudges']}>
        <LookButton
          look="etched-flat"
          label={text('widget.custom.height.move_up')}
          onPress={() => props.onNudge(false)}
        >
          <ArtIcon name="arrow-up" title="↑" />
        </LookButton>
        <LookButton
          look="etched-flat"
          label={text('widget.custom.height.move_down')}
          onPress={() => props.onNudge(true)}
        >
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
        value={shownHeight()}
        onInput={(event) => drag(event.currentTarget.valueAsNumber)}
        onChange={release}
        onPointerDown={(event) => event.currentTarget.setPointerCapture(event.pointerId)}
        onLostPointerCapture={release}
        onDblClick={() => settle(Math.trunc(shownHeight()))}
      />
      <NumberInput
        label={props.title}
        least={0}
        most={HIGHEST_STACK}
        step={EXACT_STEP}
        value={shownHeight()}
        onChange={settle}
      />
    </div>
  );
};
