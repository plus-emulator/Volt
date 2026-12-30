import type { Player, Room } from '@volt/world';
import { Match, Switch } from 'solid-js';
import { BadgeBrowser } from '../badge-browser/badge-browser.tsx';
import type { BadgeControls } from '../badge-controls.ts';
import type { BuildingControls } from '../building-controls.ts';
import type { CompanionControls } from '../companion-controls.ts';
import type { Contributions } from '../contributions.ts';
import { EffectChooser } from '../effect-chooser/effect-chooser.tsx';
import type { EffectControls } from '../effect-controls.ts';
import type { MusicControls } from '../music-controls.ts';
import type { NewThingsControls } from '../new-things-controls.ts';
import type { ProductPreviewOpener } from '../product-preview.ts';
import type { FurnitureStack } from '../stack-furniture.ts';
import { CompanionBrowser } from './companion-browser.tsx';
import { FurnitureSection } from './furniture-section.tsx';

export interface InventoryControls {
  readonly player: Player;
  readonly badges: BadgeControls;
  readonly building: BuildingControls;
  readonly companions: CompanionControls;
  readonly contributions: Contributions;
  readonly effects: EffectControls;
  readonly music: MusicControls;
  readonly newThings: NewThingsControls;
  readonly room: Room;
  readonly canBuild: boolean;
  readonly openPreview: ProductPreviewOpener;
  readonly onOpenShop: () => void;
  readonly onSell: (stack: FurnitureStack) => void;
}

interface InventorySectionProps extends InventoryControls {
  readonly section: 'furniture' | 'pet' | 'badge' | 'bot' | 'effect';
}

export const InventorySection = (props: InventorySectionProps) => (
  <Switch>
    <Match when={props.section === 'furniture'}>
      <FurnitureSection
        building={props.building}
        canBuild={props.canBuild}
        music={props.music}
        newThings={props.newThings}
        openPreview={props.openPreview}
        onOpenShop={props.onOpenShop}
        onSell={props.onSell}
        buttons={props.contributions.buttons.ownedFurniture}
      />
    </Match>
    <Match when={props.section === 'pet'}>
      <CompanionBrowser kind="pet" {...props} />
    </Match>
    <Match when={props.section === 'bot'}>
      <CompanionBrowser kind="bot" {...props} />
    </Match>
    <Match when={props.section === 'badge'}>
      <BadgeBrowser accountId={props.player.details?.id ?? 0} controls={props.badges} newThings={props.newThings} />
    </Match>
    <Match when={props.section === 'effect'}>
      <EffectChooser controls={props.effects} player={props.player} room={props.room} />
    </Match>
  </Switch>
);
