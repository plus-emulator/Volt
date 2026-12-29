import type { Element as SolidElement } from 'solid-js';
import { createSignal } from 'solid-js';
import { ButtonRow } from '../button-row/button-row.tsx';
import { LabelledField } from '../labelled-field/labelled-field.tsx';
import type { LivePanelProps } from '../live-panels/live-panel-props.ts';
import { Panel } from '../panel/panel.tsx';
import { PanelBody } from '../panel-body/panel-body.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import { TextField } from '../text-field/text-field.tsx';

interface HeightEditorProps extends Omit<LivePanelProps, 'topic'> {
  readonly title: string;
  readonly advice: string;
  readonly height: number;
  readonly children?: SolidElement;
  readonly onChange: (height: number) => void;
}

const SLIDER_TOP = 10;
const SLIDER_STEP = 0.05;
const HEIGHT_DIGITS = 2;

const writeHeight = (height: number): string => String(Number(height.toFixed(HEIGHT_DIGITS)));

export const HeightEditor = (props: HeightEditorProps) => {
  const { liftAboveStack, nudgeStackHeight } = props.controls.contents.settings;
  const [draft, setDraft] = createSignal(() => writeHeight(props.height));
  const apply = (): void => {
    const height = Number.parseFloat(draft().replace(',', '.'));
    if (height >= 0) props.onChange(height);
    else setDraft(writeHeight(props.height));
  };
  return (
    <Panel title={props.title} onClose={props.onClose}>
      <PanelBody>
        <p>{props.advice}</p>
        <LabelledField title="Height">
          <input
            type="range"
            min="0"
            max={SLIDER_TOP}
            step={SLIDER_STEP}
            value={props.height}
            onInput={(event) => setDraft(event.currentTarget.value)}
            onChange={apply}
          />
        </LabelledField>
        <TextField type="text" label="Height in tiles" text={draft()} onInput={setDraft} onEnter={apply} />
        {props.children}
        <ButtonRow>
          <PushButton label="A little lower" onPress={() => nudgeStackHeight(props.furnitureId, true)}>
            ↓
          </PushButton>
          <PushButton label="A little higher" onPress={() => nudgeStackHeight(props.furnitureId, false)}>
            ↑
          </PushButton>
          <PushButton onPress={() => props.onChange(0)}>On the floor</PushButton>
          <PushButton onPress={() => liftAboveStack(props.furnitureId)}>On top</PushButton>
          <PushButton onPress={apply}>Set</PushButton>
        </ButtonRow>
      </PanelBody>
    </Panel>
  );
};
