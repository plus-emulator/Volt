import type { Rental, RentQuestion } from '@volt/world';
import { createMemo, Loading, Show } from 'solid-js';
import type { BuildingControls, FurnitureTrait } from '../building-controls.ts';
import { PushButton } from '../push-button/push-button.tsx';
import type { RentalControls } from '../rental-controls.ts';
import { useWindowTexts } from '../window-texts.tsx';

interface RentButtonsProps {
  readonly furniture: RentQuestion['furniture'] & { readonly typeId: number; readonly rental: Rental | undefined };
  readonly place: RentQuestion['place'];
  readonly building: Pick<BuildingControls, 'loadClassName' | 'loadTraits'>;
  readonly rentals: RentalControls;
}

const TITLES = {
  room: { extend: 'infostand.button.extend', buyOut: 'infostand.button.buyout' },
  inventory: { extend: 'inventory.furni.extendrent', buyOut: 'inventory.furni.buyrenteditem' },
} as const;

export const RentButtons = (props: RentButtonsProps) => {
  const readText = useWindowTexts();
  const findTrait = createMemo(() => props.building.loadTraits());
  const hasTrait = (trait: FurnitureTrait): boolean => findTrait()(props.furniture, trait);
  const ask = async (isBuyout: boolean): Promise<void> => {
    const furniture = { id: props.furniture.id, kind: props.furniture.kind };
    const question = { furniture, place: props.place, isBuyout };
    const className = await props.building.loadClassName(props.furniture);
    props.rentals.commands.ask({ ...question, className });
  };
  return (
    <Loading>
      <Show when={props.furniture.rental && hasTrait('canExtendRent')}>
        <PushButton onPress={() => void ask(false)}>{readText(TITLES[props.place].extend)}</PushButton>
      </Show>
      <Show when={props.furniture.rental && hasTrait('canBuyOut')}>
        <PushButton onPress={() => void ask(true)}>{readText(TITLES[props.place].buyOut)}</PushButton>
      </Show>
    </Loading>
  );
};
