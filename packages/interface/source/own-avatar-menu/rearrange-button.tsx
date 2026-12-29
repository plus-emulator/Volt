import type { BuildingControls } from '../building-controls.ts';
import { PushButton } from '../push-button/push-button.tsx';
import type { RoomSelection } from '../room-selection.ts';

export interface RearrangeButtonProps {
  readonly building: Pick<BuildingControls, 'isRearranging' | 'rearrange'>;
  readonly selection: Pick<RoomSelection, 'deselect'>;
}

export const RearrangeButton = (props: RearrangeButtonProps) => {
  const toggle = (): void => {
    props.building.rearrange(!props.building.isRearranging());
    props.selection.deselect();
  };
  return (
    <PushButton onPress={toggle}>{props.building.isRearranging() ? 'Stop Decorating' : 'Decorate Room'}</PushButton>
  );
};
