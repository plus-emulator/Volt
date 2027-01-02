import { NOTE_CATEGORY, type OwnedFurniture } from '@volt/world';
import { Loading, Show, untrack } from 'solid-js';
import type { HotelControls } from '../hotel-controls.ts';
import { IS_TOUCH } from '../is-phone.ts';
import { PushButton } from '../push-button/push-button.tsx';
import { RentButtons } from '../rental/rent-buttons.tsx';
import { followDiscSongs } from '../song-preview/follow-disc-songs.ts';
import { TargetButtons } from '../target-buttons/target-buttons.tsx';
import { viewNewThings } from '../view-new-things.ts';
import { useWindowTexts } from '../window-texts.tsx';
import { isDecoration } from './furniture-filters.ts';
import { FurnitureBrowser } from './furniture-browser.tsx';
import type { FurnitureStack } from '../stack-furniture.ts';
import { UseOnPet } from './use-on-pet.tsx';

interface FurnitureSectionProps {
  readonly controls: Pick<
    HotelControls,
    'building' | 'catalogue' | 'contributions' | 'music' | 'newThings' | 'rentals'
  >;
  readonly kind: 'furniture' | 'rental';
  readonly canPlace: boolean;
  readonly onOpenShop: () => void;
  readonly onSell: (stack: FurnitureStack) => void;
}

interface StackButtonsProps extends FurnitureSectionProps {
  readonly stack: FurnitureStack;
  readonly onPlace: (stack: FurnitureStack) => void;
}

const StackButtons = (props: StackButtonsProps) => {
  const readText = useWindowTexts();
  const { building, contributions, rentals } = props.controls;
  return (
    <>
      <PushButton isMainAction={IS_TOUCH} isDisabled={!props.canPlace} onPress={() => props.onPlace(props.stack)}>
        {readText('inventory.furni.placetoroom')}
      </PushButton>
      <UseOnPet furniture={props.stack.top} building={building} />
      <Show when={props.stack.top.canSell}>
        <PushButton onPress={() => props.onSell(props.stack)}>{readText('inventory.marketplace.sell')}</PushButton>
      </Show>
      <RentButtons furniture={props.stack.top} place="inventory" building={building} rentals={rentals} />
      <TargetButtons buttons={contributions.buttons.ownedFurniture} target={props.stack} />
    </>
  );
};

export const FurnitureSection = (props: FurnitureSectionProps) => {
  const { building, catalogue, music } = props.controls;
  const canPlace = ({ category }: OwnedFurniture): boolean =>
    props.canPlace || (category === NOTE_CATEGORY && building.canHangNotes());
  const place = ({ furniture, top }: FurnitureStack): void => {
    if (canPlace(top) && furniture.length > 0) building.carryFromInventory(top);
  };
  const choose = (stack: FurnitureStack): void => {
    const taker = building.furnitureTaker();
    if (taker) taker.take(stack.furniture);
    else place(stack);
  };
  const pull = (stack: FurnitureStack): void => {
    if (!isDecoration(stack.top)) place(stack);
  };
  const findSong = followDiscSongs(building.inventory, music);
  const newThings = viewNewThings(
    props.controls.newThings,
    untrack(() => props.kind),
  );
  return (
    <Loading>
      <FurnitureBrowser
        building={building}
        loadTraits={building.loadTraits}
        loadClassifier={building.loadClassifier}
        newThings={newThings}
        canShow={({ rental }) => (rental !== undefined) === (props.kind === 'rental')}
        openPreview={catalogue.openPreview}
        findSong={findSong}
        onOpenShop={props.onOpenShop}
        takenIds={building.furnitureTaker()?.takenIds()}
        canRecycle={building.furnitureTaker() !== undefined}
        onChoose={choose}
        onPlace={place}
        onPull={pull}
      >
        {(stack) => <StackButtons {...props} canPlace={canPlace(stack().top)} stack={stack()} onPlace={place} />}
      </FurnitureBrowser>
    </Loading>
  );
};
