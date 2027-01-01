import type { RoomVisit } from '@volt/world';
import { createSignal } from 'solid-js';
import type { HotelControls } from '../hotel-controls.ts';
import { IS_TOUCH } from '../is-phone.ts';
import { HotelPurse } from './hotel-purse.tsx';
import { HotelToolbar } from './hotel-toolbar.tsx';
import { OpenFigure } from './open-figure.tsx';
import { OpenFriends } from './open-friends.tsx';
import { OpenInventory } from './open-inventory.tsx';
import { OpenSettings } from './open-settings.tsx';
import { OpenShop } from './open-shop.tsx';
import { OpenTargetedOffer } from './open-targeted-offer.tsx';
import { createOpenPanels } from './create-open-panels.ts';
import { OpenNamedPanels } from './open-named-panels.tsx';
import { OpenNavigator } from './open-navigator.tsx';
import type { PanelName } from './panel-names.ts';

interface HotelPanelsProps {
  readonly controls: HotelControls;
  readonly canBuild: boolean;
  readonly visit: RoomVisit;
}

export const HotelPanels = (props: HotelPanelsProps) => {
  const { building } = props.controls;
  const panels = createOpenPanels(props);
  const { open, openPanels, toggle } = panels;
  const [isShopWaiting, setIsShopWaiting] = createSignal(false);
  const isShopAside = () => building.isCarrying() && (IS_TOUCH || !building.furnitureTaker());
  const findOpening = (name: PanelName) => openPanels().get(name);
  return (
    <>
      <HotelPurse controls={props.controls} panels={panels} />
      <HotelToolbar
        controls={props.controls}
        visit={props.visit}
        isShopWaiting={isShopWaiting()}
        openPanels={openPanels()}
        onApproach={panels.approach}
        onToggle={toggle}
        onFindFriends={panels.findFriends}
      />
      <OpenNavigator controls={props.controls} panels={panels} />
      <OpenShop
        controls={props.controls.catalogue}
        opening={findOpening('catalogue')}
        isAside={isShopAside()}
        onWait={setIsShopWaiting}
        onClose={() => toggle('catalogue')}
      />
      <OpenTargetedOffer controls={props.controls.catalogue} />
      <OpenInventory
        controls={props.controls}
        canBuild={props.canBuild}
        opening={findOpening('inventory')}
        onOpenShop={() => open('catalogue')}
        onStartTrade={() => open('inventory', 'furniture')}
        onClose={() => toggle('inventory')}
      />
      <OpenFigure controls={props.controls} opening={findOpening('figure')} onClose={() => toggle('figure')} />
      <OpenFriends controls={props.controls} panels={panels} />
      <OpenSettings controls={props.controls} opening={findOpening('settings')} onClose={() => toggle('settings')} />
      <OpenNamedPanels controls={props.controls} visit={props.visit} openPanels={openPanels()} onToggle={toggle} />
    </>
  );
};
