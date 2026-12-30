import type { Element as SolidElement } from 'solid-js';
import { createSignal } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import type { LivePanelProps } from '../live-panels/live-panel-props.ts';
import { Panel } from '../panel/panel.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import { NumberInput } from '../number-field/number-input.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './height-editor.module.css';

interface HeightEditorProps extends Omit<LivePanelProps, 'topic'> {
  readonly title: string;
  readonly advice: string;
  readonly height: number;
  readonly children?: SolidElement;
  readonly onChange: (height: number) => void;
}

const SLIDER_TOP = 10;
const HIGHEST_STACK = 40;
const SLIDER_STEP = 0.05;
const EXACT_STEP = 0.01;
const HEIGHT_DIGITS = 2;

const roundHeight = (height: number): number => Number(height.toFixed(HEIGHT_DIGITS));

export const HeightEditor = (props: HeightEditorProps) => {
  const { liftAboveStack, nudgeStackHeight } = props.controls.contents.settings;
  const [draft, setDraft] = createSignal(() => roundHeight(props.height));
  const text = useWindowTexts();
  return (
    <Panel title={props.title} frame="illumina" rules={{ place: 'center' }} onClose={props.onClose}>
      <div class={styles['editor']}>
        <p>{props.advice}</p>
        <div class={styles['height']}>
          <div class={styles['nudges']}>
            <PushButton label="A little higher" onPress={() => nudgeStackHeight(props.furnitureId, false)}>
              <ArtIcon name="arrow-up" title="↑" />
            </PushButton>
            <PushButton label="A little lower" onPress={() => nudgeStackHeight(props.furnitureId, true)}>
              <ArtIcon name="arrow-down" title="↓" />
            </PushButton>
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
        <div class={styles['places']}>
          <PushButton onPress={() => liftAboveStack(props.furnitureId)}>{text('furniture.above.stack')}</PushButton>
          <PushButton onPress={() => props.onChange(0)}>{text('furniture.floor.level')}</PushButton>
        </div>
        {props.children}
      </div>
    </Panel>
  );
};
