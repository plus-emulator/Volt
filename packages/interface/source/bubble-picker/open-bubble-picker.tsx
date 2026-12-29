import { lazy } from 'solid-js';
import { PickerButton } from '../picker-button/picker-button.tsx';
import type { PreferenceControls } from '../preference-controls.ts';

const BubblePicker = lazy(() => import('./bubble-picker.tsx'), { export: 'BubblePicker' });

interface OpenBubblePickerProps {
  readonly controls: PreferenceControls;
}

export const OpenBubblePicker = (props: OpenBubblePickerProps) => (
  <PickerButton look="block" icon="bubble-picker" title="Bubble" label="Choose your chat bubble">
    {(close) => <BubblePicker controls={props.controls} onChoose={close} />}
  </PickerButton>
);
