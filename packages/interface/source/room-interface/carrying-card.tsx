import { Show } from 'solid-js';
import type { BuildingControls, Carrying } from '../building-controls.ts';
import { CarriedIcon } from '../carried-icon/carried-icon.tsx';
import { FlatButtons } from '../flat-buttons/flat-buttons.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import { SelectionCard } from '../selection-card/selection-card.tsx';

interface CarryingCardProps {
  readonly carrying: Carrying;
  readonly building: BuildingControls;
}

export const CarryingCard = (props: CarryingCardProps) => (
  <>
    <Show when={props.carrying.look}>{(look) => <CarriedIcon look={look()} building={props.building} />}</Show>
    <SelectionCard
      label="Placing"
      title="Placing"
      commands={
        <FlatButtons>
          <PushButton onPress={props.building.placeCarried}>Place</PushButton>
          <Show when={props.carrying.kind === 'floor'}>
            <PushButton onPress={props.building.turnCarried}>Rotate</PushButton>
          </Show>
          <Show when={props.carrying.isPlaced}>
            <PushButton onPress={props.building.pickUpCarried}>Pick up</PushButton>
          </Show>
        </FlatButtons>
      }
      onClose={props.building.stopCarrying}
    >
      {props.carrying.kind === 'wall' ? 'Point to a wall.' : 'Point to a tile, or use the arrow keys.'}
    </SelectionCard>
  </>
);
