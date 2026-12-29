import { lazy } from 'solid-js';
import type { HabbiconControls } from '../habbicon-controls.ts';
import { PickerButton } from '../picker-button/picker-button.tsx';

const HabbiconPicker = lazy(() => import('./habbicon-picker.tsx'), { export: 'HabbiconPicker' });

interface OpenHabbiconPickerProps {
  readonly controls: HabbiconControls;
  readonly look: 'field' | 'note';
  readonly onChoose: (habbiconId: number) => void;
}

export const OpenHabbiconPicker = (props: OpenHabbiconPickerProps) => (
  <PickerButton
    look={props.look}
    icon={props.look === 'note' ? 'sticky-note' : 'habbicon-picker'}
    title="Habbicon"
    label="Choose a habbicon"
  >
    {(close) => <HabbiconPicker controls={props.controls} onChoose={props.onChoose} onClose={close} />}
  </PickerButton>
);
