import { Show } from 'solid-js';
import type { BuildingControls, Carrying } from '../building-controls.ts';
import { PushButton } from '../push-button/push-button.tsx';
import { SelectionCard } from '../selection-card/selection-card.tsx';

interface CarryingCardProps {
  readonly carrying: Carrying;
  readonly building: BuildingControls;
}

export const CarryingCard = (props: CarryingCardProps) => (
  <SelectionCard
    label="Placing"
    title="Placing"
    commands={
      <>
        <PushButton onPress={props.building.placeCarried}>Place</PushButton>
        <Show when={props.carrying.kind === 'floor'}>
          <PushButton onPress={props.building.turnCarried}>Rotate</PushButton>
        </Show>
        <Show when={props.carrying.isPlaced}>
          <PushButton onPress={props.building.pickUpCarried}>Pick up</PushButton>
        </Show>
      </>
    }
    onClose={props.building.stopCarrying}
  >
    {props.carrying.kind === 'wall' ? 'Point to a wall.' : 'Point to a tile, or use the arrow keys.'}
  </SelectionCard>
);
