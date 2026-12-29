import { Loading } from 'solid-js';
import type { BuildingControls } from '../building-controls.ts';
import { Panel } from '../panel/panel.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import { FurnitureBrowser } from './furniture-browser.tsx';
import type { FurnitureStack } from './stack-furniture.ts';

interface InventoryPanelProps {
  readonly building: BuildingControls;
  readonly canBuild: boolean;
  readonly onClose: () => void;
}

export const InventoryPanel = (props: InventoryPanelProps) => {
  const place = ({ top }: FurnitureStack): void => {
    if (props.canBuild) props.building.carryFromInventory(top);
  };
  return (
    <Panel title="Inventory" onClose={props.onClose}>
      <Loading>
        <FurnitureBrowser building={props.building} onChoose={place}>
          {(stack) => (
            <PushButton isDisabled={!props.canBuild} onPress={() => place(stack())}>
              Place in room
            </PushButton>
          )}
        </FurnitureBrowser>
      </Loading>
    </Panel>
  );
};
