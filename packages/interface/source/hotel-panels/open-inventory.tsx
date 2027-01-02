import { canPlaceFurniture } from '@volt/world';
import { createEffect, createMemo, createSignal, lazy } from 'solid-js';
import { followSource } from '../follow-source.ts';
import type { HotelControls } from '../hotel-controls.ts';
import { LoadedPanel } from '../loaded-panel/loaded-panel.tsx';
import type { FurnitureStack } from '../stack-furniture.ts';
import { OpenPanel } from './open-panel.tsx';
import type { PanelOpening } from '../panel-names.ts';

const InventoryPanel = lazy(() => import('../inventory-panel/inventory-panel.tsx'), { export: 'InventoryPanel' });
const SellPanel = lazy(() => import('../sell-panel/sell-panel.tsx'), { export: 'SellPanel' });

interface OpenInventoryProps {
  readonly controls: HotelControls;
  readonly opening: PanelOpening | undefined;
  readonly onOpenShop: () => void;
  readonly onStartTrade: () => void;
  readonly onClose: () => void;
}

export const OpenInventory = (props: OpenInventoryProps) => {
  const [section, setSection] = createSignal<string | undefined>((previous) => props.opening?.section ?? previous);
  const hasPartner = followSource(props.controls.trade.trade, ({ partnerSide }) => partnerSide !== undefined);
  const hasWiredTrade = followSource(props.controls.wiredChests.chests, ({ content }) => content.trade !== undefined);
  const isTrading = createMemo(() => hasPartner() || hasWiredTrade());
  createEffect(isTrading, (hasStarted) => {
    if (!hasStarted) return;
    if (props.controls.building.isCarrying()) props.controls.building.stopCarrying();
    props.onStartTrade();
  });
  const canPlace = followSource(props.controls.room, canPlaceFurniture);
  const [soldStack, setSoldStack] = createSignal<FurnitureStack>();
  return (
    <>
      <OpenPanel
        name="inventory"
        opening={props.controls.building.isCarrying() && !isTrading() ? undefined : props.opening}
      >
        <InventoryPanel
          controls={props.controls}
          canPlace={canPlace()}
          section={section()}
          onChooseSection={setSection}
          onOpenShop={props.onOpenShop}
          onSell={setSoldStack}
          onClose={props.onClose}
        />
      </OpenPanel>
      <LoadedPanel when={soldStack()} isKeyed>
        {(stack) => <SellPanel stack={stack()} controls={props.controls} onClose={() => setSoldStack(undefined)} />}
      </LoadedPanel>
    </>
  );
};
