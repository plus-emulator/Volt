import { lazy } from 'solid-js';
import type { BuildingControls } from '../building-controls.ts';
import type { WarehouseCatalogueControls } from '../catalogue-controls.ts';
import { LoadedPanel } from '../loaded-panel/loaded-panel.tsx';
import { PanelCall } from '../panel/panel-call.ts';
import { SetAside } from '../set-aside/set-aside.tsx';
import type { PanelToggles } from './panel-names.ts';

const CataloguePanel = lazy(() => import('../catalogue-panel/catalogue-panel.tsx'), { export: 'CataloguePanel' });

interface OpenWarehouseProps extends PanelToggles {
  readonly building: BuildingControls;
  readonly warehouse: WarehouseCatalogueControls;
}

interface WarehouseWindowProps extends Pick<OpenWarehouseProps, 'building' | 'warehouse'> {
  readonly onClose: () => void;
}

const WarehouseWindow = (props: WarehouseWindowProps) => (
  <SetAside isAside={props.building.isCarrying()}>
    <CataloguePanel controls={props.warehouse} onClose={props.onClose} />
  </SetAside>
);

export const OpenWarehouse = (props: OpenWarehouseProps) => {
  const { isChoosing, stopChoosing } = props.warehouse.warehouse;
  const close = (): void => {
    if (isChoosing()) stopChoosing();
    else props.onToggle('warehouse');
  };
  return (
    <PanelCall value={() => props.openPanels.get('warehouse')}>
      <LoadedPanel when={isChoosing() || props.openPanels.has('warehouse')}>
        <WarehouseWindow building={props.building} warehouse={props.warehouse} onClose={close} />
      </LoadedPanel>
    </PanelCall>
  );
};
