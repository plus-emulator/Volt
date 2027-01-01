import { Show } from 'solid-js';
import type { SelectedFurniture } from '../building-controls.ts';
import { followSource } from '../follow-source.ts';
import { PushButton } from '../push-button/push-button.tsx';
import type { HotelControls } from '../hotel-controls.ts';
import { useWindowTexts } from '../window-texts.tsx';

interface LabelStyleButtonProps {
  readonly furniture: SelectedFurniture;
  readonly controls: Pick<HotelControls, 'wired' | 'wiredRoom'>;
}

export const LabelStyleButton = (props: LabelStyleButtonProps) => {
  const readText = useWindowTexts();
  const { wired, wiredRoom } = props.controls;
  const canChange = followSource(wired.wired, (source) => source.canChange);
  const labels = followSource(wiredRoom.snapshot.labels, ({ byFurnitureId }) => byFurnitureId);
  const isLabel = () => props.furniture.kind === 'floor' && labels().has(props.furniture.id);
  return (
    <Show when={canChange() && isLabel()}>
      <PushButton onPress={() => wiredRoom.labelWindow.open(props.furniture.id)}>
        {readText('infostand.button.label_settings')}
      </PushButton>
    </Show>
  );
};
