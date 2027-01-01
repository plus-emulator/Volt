import type { OwnedFurniture } from '@volt/world';
import { Loading, Show } from 'solid-js';
import type { BuildingControls } from '../building-controls.ts';
import type { ContributionList } from '../contribution-list.ts';
import type { TargetButton } from '../contributions.ts';
import { IS_TOUCH } from '../is-phone.ts';
import type { MusicControls } from '../music-controls.ts';
import type { NewThingsControls } from '../new-things-controls.ts';
import type { ProductPreviewOpener } from '../product-preview.ts';
import { PushButton } from '../push-button/push-button.tsx';
import { followDiscSongs } from '../song-preview/follow-disc-songs.ts';
import { TargetButtons } from '../target-buttons/target-buttons.tsx';
import { viewNewThings } from '../view-new-things.ts';
import { useWindowTexts } from '../window-texts.tsx';
import { isDecoration, NOTE_CATEGORY } from './furniture-filters.ts';
import { FurnitureBrowser } from './furniture-browser.tsx';
import type { FurnitureStack } from '../stack-furniture.ts';
import { UseOnPet } from './use-on-pet.tsx';

interface FurnitureSectionProps {
  readonly building: BuildingControls;
  readonly canBuild: boolean;
  readonly music: MusicControls;
  readonly newThings: NewThingsControls;
  readonly openPreview: ProductPreviewOpener;
  readonly onOpenShop: () => void;
  readonly onSell: (stack: FurnitureStack) => void;
  readonly buttons: ContributionList<TargetButton<FurnitureStack>>;
}

export const FurnitureSection = (props: FurnitureSectionProps) => {
  const readText = useWindowTexts();
  const canPlace = ({ category }: OwnedFurniture): boolean =>
    props.canBuild || (category === NOTE_CATEGORY && props.building.canHangNotes());
  const place = ({ furniture, top }: FurnitureStack): void => {
    if (canPlace(top) && furniture.length > 0) props.building.carryFromInventory(top);
  };
  const choose = (stack: FurnitureStack): void => {
    const taker = props.building.furnitureTaker();
    if (taker) taker.take(stack.furniture);
    else place(stack);
  };
  const pull = (stack: FurnitureStack): void => {
    if (!isDecoration(stack.top)) place(stack);
  };
  const findSong = followDiscSongs(props.building.inventory, props.music);
  const newThings = viewNewThings(props.newThings, 'furniture');
  return (
    <Loading>
      <FurnitureBrowser
        building={props.building}
        loadTraits={props.building.loadTraits}
        loadClassifier={props.building.loadClassifier}
        newThings={newThings}
        openPreview={props.openPreview}
        findSong={findSong}
        onOpenShop={props.onOpenShop}
        takenIds={props.building.furnitureTaker()?.takenIds()}
        canRecycle={props.building.furnitureTaker() !== undefined}
        onChoose={choose}
        onPlace={place}
        onPull={pull}
      >
        {(stack) => (
          <>
            <PushButton isMainAction={IS_TOUCH} isDisabled={!canPlace(stack().top)} onPress={() => place(stack())}>
              {readText('inventory.furni.placetoroom')}
            </PushButton>
            <UseOnPet furniture={stack().top} building={props.building} />
            <Show when={stack().top.canSell}>
              <PushButton onPress={() => props.onSell(stack())}>{readText('inventory.marketplace.sell')}</PushButton>
            </Show>
            <TargetButtons buttons={props.buttons} target={stack()} />
          </>
        )}
      </FurnitureBrowser>
    </Loading>
  );
};
