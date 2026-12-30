import { type Habbicons, listHabbicons } from '@volt/world';
import { lazy, Show, useContext } from 'solid-js';
import { followSource } from '../follow-source.ts';
import type { HabbiconControls } from '../habbicon-controls.ts';
import { LoadedImage } from '../painted-image/painted-image.tsx';
import { PainterProvider } from '../painters.ts';
import { PickerButton } from '../picker-button/picker-button.tsx';

const HabbiconPicker = lazy(() => import('./habbicon-picker.tsx'), { export: 'HabbiconPicker' });

interface OpenHabbiconPickerProps {
  readonly controls: HabbiconControls;
  readonly look: 'field' | 'note';
  readonly onChoose: (habbiconId: number) => void;
}

const findLastSetIcon = ({ recentIds: [lastId], sets }: Habbicons): number | undefined =>
  sets?.find((set) => listHabbicons(set).some(({ id }) => id === lastId))?.habbicons[0]?.id;

export const OpenHabbiconPicker = (props: OpenHabbiconPickerProps) => {
  const { loadHabbiconImage } = useContext(PainterProvider);
  const lastSetIcon = followSource(props.controls.habbicons, findLastSetIcon);
  return (
    <PickerButton
      look={props.look}
      icon={props.look === 'note' ? 'sticky-note' : 'habbicon-picker'}
      title="Habbicon"
      label="Choose a habbicon"
      mark={
        <Show when={props.look === 'note' && lastSetIcon()}>
          {(habbiconId) => <LoadedImage source={habbiconId()} load={loadHabbiconImage} />}
        </Show>
      }
    >
      {(close) => <HabbiconPicker controls={props.controls} onChoose={props.onChoose} onClose={close} />}
    </PickerButton>
  );
};
