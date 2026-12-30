import type { Player, Room } from '@volt/world';
import { Loading, Match, Switch } from 'solid-js';
import { BadgeBrowser } from '../badge-browser/badge-browser.tsx';
import type { BadgeControls } from '../badge-controls.ts';
import type { BuildingControls } from '../building-controls.ts';
import type { CompanionControls } from '../companion-controls.ts';
import type { Contributions } from '../contributions.ts';
import { EffectChooser } from '../effect-chooser/effect-chooser.tsx';
import type { EffectControls } from '../effect-controls.ts';
import styles from './inventory-panel.module.css';
import type { ProductPreviewOpener } from '../product-preview.ts';
import { Panel } from '../panel/panel.tsx';
import type { WindowRules } from '../panel/window-rules.ts';
import type { MusicControls } from '../music-controls.ts';
import type { NewThingsControls } from '../new-things-controls.ts';
import { NewThingsCount } from '../new-things-count/new-things-count.tsx';
import { TabBar } from '../tab-bar/tab-bar.tsx';
import type { FurnitureStack } from '../stack-furniture.ts';
import { CompanionBrowser } from './companion-browser.tsx';
import { FurnitureSection } from './furniture-section.tsx';

interface InventoryPanelProps {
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
  readonly section: string | undefined;
  readonly openPreview: ProductPreviewOpener;
  readonly onChooseSection: (section: string) => void;
  readonly onOpenShop: () => void;
  readonly onSell: (stack: FurnitureStack) => void;
  readonly onClose: () => void;
}

const SECTIONS = [
  { value: 'furniture', title: 'Furniture' },
  { value: 'pet', title: 'Pets' },
  { value: 'badge', title: 'Badges' },
  { value: 'bot', title: 'Bots' },
  { value: 'effect', title: 'Effects' },
] as const;

const INVENTORY_RULES: WindowRules = { size: [490, 342], place: [120, 150] };

export const InventoryPanel = (props: InventoryPanelProps) => {
  const section = () => SECTIONS.find(({ value }) => value === props.section)?.value ?? 'furniture';
  return (
    <Panel title="Inventory" rules={INVENTORY_RULES} onClose={props.onClose}>
      <div class={styles['inventory']}>
        <TabBar tabs={SECTIONS} chosen={section()} onChoose={props.onChooseSection}>
          {(tab) => tab !== 'effect' && <NewThingsCount newThings={props.newThings.newThings} kinds={[tab]} />}
        </TabBar>
        <Loading>
          <Switch>
            <Match when={section() === 'furniture'}>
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
            <Match when={section() === 'pet'}>
              <CompanionBrowser kind="pet" {...props} />
            </Match>
            <Match when={section() === 'bot'}>
              <CompanionBrowser kind="bot" {...props} />
            </Match>
            <Match when={section() === 'badge'}>
              <BadgeBrowser
                accountId={props.player.details?.id ?? 0}
                controls={props.badges}
                newThings={props.newThings}
              />
            </Match>
            <Match when={section() === 'effect'}>
              <EffectChooser controls={props.effects} player={props.player} room={props.room} />
            </Match>
          </Switch>
        </Loading>
      </div>
    </Panel>
  );
};
