import { Show } from 'solid-js';
import type { BuildingControls, Carrying } from '../building-controls.ts';
import { CarriedIcon } from '../carried-icon/carried-icon.tsx';
import { FlatButtons } from '../flat-buttons/flat-buttons.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import { SelectionCard } from '../selection-card/selection-card.tsx';
import { useWindowTexts } from '../window-texts.tsx';

const HINTS: Readonly<Record<Carrying['kind'], string>> = {
  floor: 'Point to a tile, or use the arrow keys.',
  companion: 'Point to a tile, or use the arrow keys.',
  wall: 'Point to a wall.',
  decoration: 'Point to the floor or a wall.',
};

interface CarryingCardProps {
  readonly carrying: Carrying;
  readonly building: BuildingControls;
}

export const CarryingCard = (props: CarryingCardProps) => {
  const readText = useWindowTexts();
  return (
    <>
      <Show when={props.carrying.look}>{(look) => <CarriedIcon look={look()} building={props.building} />}</Show>
      <SelectionCard
        label="Placing"
        title="Placing"
        commands={
          <FlatButtons>
            <Show when={props.carrying.kind !== 'decoration'}>
              <PushButton onPress={props.building.placeCarried}>Place</PushButton>
            </Show>
            <Show when={props.carrying.kind === 'floor'}>
              <PushButton onPress={props.building.turnCarried}>{readText('infostand.button.rotate')}</PushButton>
            </Show>
            <Show when={props.carrying.isPlaced}>
              <PushButton onPress={props.building.pickUpCarried}>{readText('infostand.button.pickup')}</PushButton>
            </Show>
          </FlatButtons>
        }
        onClose={props.building.stopCarrying}
      >
        {HINTS[props.carrying.kind]}
      </SelectionCard>
    </>
  );
};
