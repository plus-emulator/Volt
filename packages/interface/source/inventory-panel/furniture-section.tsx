import { DISC_CATEGORY } from '@volt/world';
import { Loading, Show } from 'solid-js';
import type { BuildingControls } from '../building-controls.ts';
import type { ContributionList } from '../contribution-list.ts';
import type { TargetButton } from '../contributions.ts';
import type { MusicControls } from '../music-controls.ts';
import type { NewThingsControls } from '../new-things-controls.ts';
import type { ProductPreviewOpener } from '../product-preview.ts';
import { PushButton } from '../push-button/push-button.tsx';
import { DiscPreview } from '../song-preview/disc-preview.tsx';
import { TargetButtons } from '../target-buttons/target-buttons.tsx';
import { viewNewThings } from '../view-new-things.ts';
import { useWindowTexts } from '../window-texts.tsx';
import { FurnitureBrowser } from './furniture-browser.tsx';
import type { FurnitureStack } from '../stack-furniture.ts';
import { UseOnPet } from './use-on-pet.tsx';

const IS_COARSE = matchMedia('(pointer: coarse)').matches;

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
  const place = ({ top }: FurnitureStack): void => {
    if (props.canBuild) props.building.carryFromInventory(top);
  };
  const newThings = viewNewThings(props.newThings, 'furniture');
  return (
    <Loading>
      <FurnitureBrowser
        building={props.building}
        loadTraits={props.building.loadTraits}
        loadClassifier={props.building.loadClassifier}
        newThings={newThings}
        openPreview={props.openPreview}
        onOpenShop={props.onOpenShop}
        onChoose={place}
      >
        {(stack) => (
          <>
            <Show when={stack().top.category === DISC_CATEGORY}>
              <DiscPreview disc={stack().top} controls={props.music} />
            </Show>
            <PushButton isMainAction={IS_COARSE} isDisabled={!props.canBuild} onPress={() => place(stack())}>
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
