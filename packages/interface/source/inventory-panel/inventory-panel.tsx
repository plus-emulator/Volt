import type { Player, Room } from '@volt/world';
import { createSignal, Loading, Match, Switch } from 'solid-js';
import { BadgeBrowser } from '../badge-browser/badge-browser.tsx';
import type { BadgeControls } from '../badge-controls.ts';
import type { BuildingControls } from '../building-controls.ts';
import type { CompanionControls } from '../companion-controls.ts';
import type { Contributions } from '../contributions.ts';
import styles from './inventory-panel.module.css';
import type { ProductPreviewOpener } from '../product-preview.ts';
import { Panel } from '../panel/panel.tsx';
import { TabBar } from '../tab-bar/tab-bar.tsx';
import type { RoomView } from '../room-view.ts';
import type { FurnitureStack } from '../stack-furniture.ts';
import { CompanionBrowser } from './companion-browser.tsx';
import { FurnitureSection } from './furniture-section.tsx';

interface InventoryPanelProps {
  readonly player: Player;
  readonly badges: BadgeControls;
  readonly building: BuildingControls;
  readonly companions: CompanionControls;
  readonly contributions: Contributions;
  readonly room: Room;
  readonly loadFigureImage: RoomView['loadFigureImage'];
  readonly canBuild: boolean;
  readonly openPreview: ProductPreviewOpener;
  readonly onSell: (stack: FurnitureStack) => void;
  readonly onClose: () => void;
}

const SECTIONS = [
  { value: 'furniture', title: 'Furniture' },
  { value: 'pets', title: 'Pets' },
  { value: 'bots', title: 'Bots' },
  { value: 'badges', title: 'Badges' },
] as const;

const [section, setSection] = createSignal<(typeof SECTIONS)[number]['value']>('furniture');

export const InventoryPanel = (props: InventoryPanelProps) => (
  <Panel title="Inventory" onClose={props.onClose}>
    <div class={styles['inventory']}>
      <TabBar tabs={SECTIONS} chosen={section()} onChoose={setSection} />
      <Loading>
        <Switch>
          <Match when={section() === 'furniture'}>
            <FurnitureSection
              building={props.building}
              canBuild={props.canBuild}
              openPreview={props.openPreview}
              onSell={props.onSell}
              buttons={props.contributions.buttons.ownedFurniture}
            />
          </Match>
          <Match when={section() === 'pets'}>
            <CompanionBrowser kind="pet" {...props} />
          </Match>
          <Match when={section() === 'bots'}>
            <CompanionBrowser kind="bot" {...props} />
          </Match>
          <Match when={section() === 'badges'}>
            <BadgeBrowser accountId={props.player.details?.id ?? 0} controls={props.badges} />
          </Match>
        </Switch>
      </Loading>
    </div>
  </Panel>
);
