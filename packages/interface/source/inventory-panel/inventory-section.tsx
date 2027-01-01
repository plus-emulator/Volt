import { Match, Switch } from 'solid-js';
import { BadgeBrowser } from '../badge-browser/badge-browser.tsx';
import type { HotelControls } from '../hotel-controls.ts';
import type { FurnitureStack } from '../stack-furniture.ts';
import { CompanionBrowser } from './companion-browser.tsx';
import { FurnitureSection } from './furniture-section.tsx';

interface InventorySectionProps {
  readonly controls: Pick<
    HotelControls,
    'badges' | 'building' | 'companions' | 'contributions' | 'music' | 'newThings' | 'player' | 'room' | 'catalogue'
  >;
  readonly canBuild: boolean;
  readonly onOpenShop: () => void;
  readonly onSell: (stack: FurnitureStack) => void;
  readonly section: 'furniture' | 'pet' | 'badge' | 'bot';
}

export const InventorySection = (props: InventorySectionProps) => (
  <Switch>
    <Match when={props.section === 'furniture'}>
      <FurnitureSection
        building={props.controls.building}
        canBuild={props.canBuild}
        music={props.controls.music}
        newThings={props.controls.newThings}
        openPreview={props.controls.catalogue.openPreview}
        onOpenShop={props.onOpenShop}
        onSell={props.onSell}
        buttons={props.controls.contributions.buttons.ownedFurniture}
      />
    </Match>
    <Match when={props.section === 'pet'}>
      <CompanionBrowser kind="pet" controls={props.controls} onOpenShop={props.onOpenShop} />
    </Match>
    <Match when={props.section === 'bot'}>
      <CompanionBrowser kind="bot" controls={props.controls} onOpenShop={props.onOpenShop} />
    </Match>
    <Match when={props.section === 'badge'}>
      <BadgeBrowser
        accountId={props.controls.player.details?.id ?? 0}
        controls={props.controls.badges}
        newThings={props.controls.newThings}
      />
    </Match>
  </Switch>
);
