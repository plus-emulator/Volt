import { Loading, Show } from 'solid-js';
import type { BuildingControls } from '../building-controls.ts';
import type { ContributionList } from '../contribution-list.ts';
import type { TargetButton } from '../contributions.ts';
import type { ProductPreviewOpener } from '../product-preview.ts';
import { PushButton } from '../push-button/push-button.tsx';
import { TargetButtons } from '../target-buttons/target-buttons.tsx';
import { FurnitureBrowser } from './furniture-browser.tsx';
import type { FurnitureStack } from '../stack-furniture.ts';

interface FurnitureSectionProps {
  readonly building: BuildingControls;
  readonly canBuild: boolean;
  readonly openPreview: ProductPreviewOpener;
  readonly onSell: (stack: FurnitureStack) => void;
  readonly buttons: ContributionList<TargetButton<FurnitureStack>>;
}

export const FurnitureSection = (props: FurnitureSectionProps) => {
  const place = ({ top }: FurnitureStack): void => {
    if (props.canBuild) props.building.carryFromInventory(top);
  };
  return (
    <Loading>
      <FurnitureBrowser building={props.building} openPreview={props.openPreview} onChoose={place}>
        {(stack) => (
          <>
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
