import { Loading } from 'solid-js';
import type { BuildingControls } from '../building-controls.ts';
import { Panel } from '../panel/panel.tsx';
import { FurnitureBrowser } from './furniture-browser.tsx';

interface InventoryPanelProps {
  readonly building: BuildingControls;
  readonly canBuild: boolean;
  readonly onClose: () => void;
}

export const InventoryPanel = (props: InventoryPanelProps) => (
  <Panel title="Inventory" onClose={props.onClose}>
    <Loading>
      <FurnitureBrowser building={props.building} canBuild={props.canBuild} />
    </Loading>
  </Panel>
);
