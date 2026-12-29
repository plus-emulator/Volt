import { DISC_CATEGORY, type OwnedFurniture } from '@volt/world';
import { createSignal, Loading, Show } from 'solid-js';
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
import { SelectField } from '../select-field/select-field.tsx';
import { FURNITURE_FILTER_OPTIONS, FURNITURE_FILTERS } from './furniture-filters.ts';
import { FurnitureBrowser } from './furniture-browser.tsx';
import type { FurnitureStack } from '../stack-furniture.ts';

const describeUses = ({ canRecycle, canTrade }: OwnedFurniture): string =>
  `${canTrade ? 'Can' : 'Cannot'} be traded. ${canRecycle ? 'Can' : 'Cannot'} be recycled.`;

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
  const place = ({ top }: FurnitureStack): void => {
    if (props.canBuild) props.building.carryFromInventory(top);
  };
  const [filterName, setFilterName] = createSignal<keyof typeof FURNITURE_FILTERS>('everything');
  const newIds = viewNewThings(props.newThings, 'furniture');
  return (
    <Loading>
      <FurnitureBrowser
        canShow={(furniture) => FURNITURE_FILTERS[filterName()](furniture)}
        filter={
          <SelectField
            title="Show"
            isTitleHidden
            options={FURNITURE_FILTER_OPTIONS}
            value={filterName()}
            onChange={setFilterName}
          />
        }
        building={props.building}
        newIds={newIds()}
        openPreview={props.openPreview}
        onOpenShop={props.onOpenShop}
        onChoose={place}
      >
        {(stack) => (
          <>
            <span>{describeUses(stack().top)}</span>
            <Show when={stack().top.category === DISC_CATEGORY}>
              <DiscPreview disc={stack().top} controls={props.music} />
            </Show>
            <PushButton isMainAction isDisabled={!props.canBuild} onPress={() => place(stack())}>
              Place in room
            </PushButton>
            <Show when={stack().top.canSell}>
              <PushButton onPress={() => props.onSell(stack())}>Sell</PushButton>
            </Show>
            <TargetButtons buttons={props.buttons} target={stack()} />
          </>
        )}
      </FurnitureBrowser>
    </Loading>
  );
};
