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
import { createFurnitureQuery } from './create-furniture-query.ts';
import { FurnitureBrowser } from './furniture-browser.tsx';
import { FurnitureSearch } from './furniture-search.tsx';
import type { FurnitureStack } from '../stack-furniture.ts';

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
  const place = ({ top }: FurnitureStack): void => {
    if (props.canBuild) props.building.carryFromInventory(top);
  };
  const { isWanted, query, setQuery } = createFurnitureQuery();
  const newIds = viewNewThings(props.newThings, 'furniture');
  return (
    <Loading>
      <FurnitureBrowser
        canShow={isWanted}
        filter={<FurnitureSearch query={query()} onChange={setQuery} />}
        building={props.building}
        newIds={newIds()}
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
              Place in room
            </PushButton>
            <Show when={stack().top.canSell}>
              <PushButton onPress={() => props.onSell(stack())}>Sell in Marketplace</PushButton>
            </Show>
            <TargetButtons buttons={props.buttons} target={stack()} />
          </>
        )}
      </FurnitureBrowser>
    </Loading>
  );
};
