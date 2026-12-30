import type { BuildingControls } from '../building-controls.ts';
import { PushButton } from '../push-button/push-button.tsx';
import type { RoomSelection } from '../room-selection.ts';
import { useWindowTexts } from '../window-texts.tsx';

export interface RearrangeButtonProps {
  readonly building: Pick<BuildingControls, 'isRearranging' | 'rearrange'>;
  readonly selection: Pick<RoomSelection, 'deselect'>;
}

export const RearrangeButton = (props: RearrangeButtonProps) => {
  const readText = useWindowTexts();
  const toggle = (): void => {
    props.building.rearrange(!props.building.isRearranging());
    props.selection.deselect();
  };
  return (
    <PushButton onPress={toggle}>
      {readText(props.building.isRearranging() ? 'widget.avatar.stop_decorating' : 'widget.avatar.decorate')}
    </PushButton>
  );
};
