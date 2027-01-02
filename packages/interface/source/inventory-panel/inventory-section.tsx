import { Match, Switch } from 'solid-js';
import { BadgeBrowser } from '../badge-browser/badge-browser.tsx';
import type { HotelControls } from '../hotel-controls.ts';
import type { FurnitureStack } from '../stack-furniture.ts';
import { CompanionBrowser } from './companion-browser.tsx';
import { FurnitureSection } from './furniture-section.tsx';

interface InventorySectionProps {
  readonly controls: Pick<
    HotelControls,
    | 'badges'
    | 'building'
    | 'catalogue'
    | 'companions'
    | 'contributions'
    | 'music'
    | 'newThings'
    | 'player'
    | 'rentals'
    | 'room'
  >;
  readonly canPlace: boolean;
  readonly onOpenShop: () => void;
  readonly onSell: (stack: FurnitureStack) => void;
  readonly section: 'furniture' | 'rental' | 'pet' | 'badge' | 'bot';
}

export const InventorySection = (props: InventorySectionProps) => (
  <Switch>
    <Match when={props.section === 'furniture'}>
      <FurnitureSection {...props} kind="furniture" />
    </Match>
    <Match when={props.section === 'rental'}>
      <FurnitureSection {...props} kind="rental" />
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
