import { type Habbicons, listHabbicons } from '@volt/world';
import { lazy, Show, useContext } from 'solid-js';
import { followSource } from '../follow-source.ts';
import type { HotelControls } from '../hotel-controls.ts';
import { LoadedImage } from '../painted-image/painted-image.tsx';
import { PainterProvider } from '../painters.ts';
import { PickerButton } from '../picker-button/picker-button.tsx';

const HabbiconPicker = lazy(() => import('./habbicon-picker.tsx'), { export: 'HabbiconPicker' });

interface OpenHabbiconPickerProps {
  readonly controls: Pick<HotelControls, 'habbicons' | 'newThings' | 'openPanel'>;
  readonly look: 'field' | 'note';
  readonly onChoose: (habbiconId: number) => void;
}

const findShownSet = ({ recentIds: [lastId], sets }: Habbicons): number | undefined =>
  (sets?.find((set) => listHabbicons(set).some(({ id }) => id === lastId)) ?? sets?.[0])?.id;

export const OpenHabbiconPicker = (props: OpenHabbiconPickerProps) => {
  const { loadHabbiconSetImage } = useContext(PainterProvider);
  const shownSet = followSource(props.controls.habbicons.habbicons, findShownSet);
  return (
    <PickerButton
      look={props.look}
      icon={props.look === 'note' ? 'sticky-note' : 'habbicon-picker'}
      title="Habbicon"
      label="Choose a habbicon"
      mark={
        <Show when={props.look === 'note' && shownSet()}>
          {(setId) => <LoadedImage source={setId()} load={loadHabbiconSetImage} />}
        </Show>
      }
    >
      {(close) => <HabbiconPicker controls={props.controls} onChoose={props.onChoose} onClose={close} />}
    </PickerButton>
  );
};
