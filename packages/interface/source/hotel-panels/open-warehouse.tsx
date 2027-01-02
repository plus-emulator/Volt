import { lazy } from 'solid-js';
import type { HotelControls } from '../hotel-controls.ts';
import { InterfacePart } from '../interface-part/interface-part.tsx';
import { LoadedPanel } from '../loaded-panel/loaded-panel.tsx';
import { PanelCall } from '../panel/panel-call.ts';
import { SetAside } from '../set-aside/set-aside.tsx';
import type { PanelToggles } from '../panel-names.ts';

const CataloguePanel = lazy(() => import('../catalogue-panel/catalogue-panel.tsx'), { export: 'CataloguePanel' });

interface OpenWarehouseProps extends PanelToggles {
  readonly controls: HotelControls;
}

interface WarehouseWindowProps {
  readonly controls: HotelControls;
  readonly onClose: () => void;
}

const WarehouseWindow = (props: WarehouseWindowProps) => {
  const warehouseControls: HotelControls = { ...props.controls, catalogue: props.controls.warehouse };
  return (
    <SetAside isAside={props.controls.building.isCarrying()}>
      <CataloguePanel controls={warehouseControls} onClose={props.onClose} />
    </SetAside>
  );
};

export const OpenWarehouse = (props: OpenWarehouseProps) => {
  const { isChoosing, stopChoosing } = props.controls.warehouse.warehouse;
  const close = (): void => {
    if (isChoosing()) stopChoosing();
    else props.onToggle('warehouse');
  };
  return (
    <PanelCall value={() => props.openPanels.get('warehouse')}>
      <LoadedPanel when={isChoosing() || props.openPanels.has('warehouse')}>
        <InterfacePart name="warehouse" onClose={close}>
          <WarehouseWindow controls={props.controls} onClose={close} />
        </InterfacePart>
      </LoadedPanel>
    </PanelCall>
  );
};
