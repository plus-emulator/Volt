import type { Player, Room } from '@volt/world';
import { createEffect, createSignal, lazy } from 'solid-js';
import { followSource } from '../follow-source.ts';
import { LoadedPanel } from '../loaded-panel/loaded-panel.tsx';
import type { BadgeControls } from '../badge-controls.ts';
import type { BuildingControls } from '../building-controls.ts';
import type { CatalogueControls } from '../catalogue-controls.ts';
import type { CompanionControls } from '../companion-controls.ts';
import type { Contributions } from '../contributions.ts';
import type { EffectControls } from '../effect-controls.ts';
import type { FriendsControls } from '../friends-controls.ts';
import type { MarketplaceControls } from '../marketplace-controls.ts';
import type { NewThingsControls } from '../new-things-controls.ts';
import type { ProfileControls } from '../profile-controls.ts';
import type { RoomView } from '../room-view.ts';
import type { FurnitureStack } from '../stack-furniture.ts';
import type { TradeControls } from '../trade-controls.ts';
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
  readonly friends: Pick<FriendsControls, 'friends'>;
  readonly opening: PanelOpening | undefined;
  readonly market: MarketplaceControls;
  readonly newThings: NewThingsControls;
  readonly player: Player;
  readonly profile: Pick<ProfileControls, 'open'>;
  readonly room: Room;
  readonly shop: Pick<CatalogueControls, 'music' | 'openPreview'>;
  readonly trade: TradeControls;
  readonly view: RoomView;
  readonly onOpenShop: () => void;
  readonly onStartTrade: () => void;
  readonly onClose: () => void;
}

export const OpenInventory = (props: OpenInventoryProps) => {
  const [section, setSection] = createSignal<string | undefined>((previous) => props.opening?.section ?? previous);
  const isTrading = followSource(props.trade.trade, ({ partnerSide }) => partnerSide !== undefined);
  createEffect(isTrading, (hasStarted) => {
    if (!hasStarted) return;
    if (props.building.isCarrying()) props.building.stopCarrying();
    props.onStartTrade();
  });
  const [soldStack, setSoldStack] = createSignal<FurnitureStack>();
  return (
    <>
      <OpenPanel opening={props.building.isCarrying() && !isTrading() ? undefined : props.opening}>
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
