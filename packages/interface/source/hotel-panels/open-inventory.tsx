import type { Player, Room } from '@volt/world';
import { createSignal, lazy } from 'solid-js';
import { LoadedPanel } from '../loaded-panel/loaded-panel.tsx';
import type { BadgeControls } from '../badge-controls.ts';
import type { BuildingControls } from '../building-controls.ts';
import type { CatalogueControls } from '../catalogue-controls.ts';
import type { CompanionControls } from '../companion-controls.ts';
import type { Contributions } from '../contributions.ts';
import type { EffectControls } from '../effect-controls.ts';
import type { MarketplaceControls } from '../marketplace-controls.ts';
import type { NewThingsControls } from '../new-things-controls.ts';
import type { RoomView } from '../room-view.ts';
import type { FurnitureStack } from '../stack-furniture.ts';
import { OpenPanel } from './open-panel.tsx';
import type { PanelOpening } from './panel-names.ts';

const InventoryPanel = lazy(() => import('../inventory-panel/inventory-panel.tsx'), { export: 'InventoryPanel' });
const SellPanel = lazy(() => import('../sell-panel/sell-panel.tsx'), { export: 'SellPanel' });

interface OpenInventoryProps {
  readonly badges: BadgeControls;
  readonly building: BuildingControls;
  readonly canBuild: boolean;
  readonly companions: CompanionControls;
  readonly contributions: Contributions;
  readonly effects: EffectControls;
  readonly opening: PanelOpening | undefined;
  readonly market: MarketplaceControls;
  readonly newThings: NewThingsControls;
  readonly player: Player;
  readonly room: Room;
  readonly shop: Pick<CatalogueControls, 'music' | 'openPreview'>;
  readonly view: RoomView;
  readonly onOpenShop: () => void;
  readonly onClose: () => void;
}

export const OpenInventory = (props: OpenInventoryProps) => {
  const [section, setSection] = createSignal<string | undefined>((previous) => props.opening?.section ?? previous);
  const [soldStack, setSoldStack] = createSignal<FurnitureStack>();
  return (
    <>
      <OpenPanel opening={props.building.isCarrying() ? undefined : props.opening}>
        <InventoryPanel
          {...props}
          section={section()}
          music={props.shop.music}
          openPreview={props.shop.openPreview}
          onChooseSection={setSection}
          onSell={setSoldStack}
          onClose={props.onClose}
        />
      </OpenPanel>
      <LoadedPanel when={soldStack()} isKeyed>
        {(stack) => <SellPanel stack={stack()} controls={props.market} onClose={() => setSoldStack(undefined)} />}
      </LoadedPanel>
    </>
  );
};
