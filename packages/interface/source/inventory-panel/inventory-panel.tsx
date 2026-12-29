import type { Player, Room } from '@volt/world';
import { createEffect, createSignal, Loading, Match, Switch } from 'solid-js';
import { BadgeBrowser } from '../badge-browser/badge-browser.tsx';
import type { BadgeControls } from '../badge-controls.ts';
import type { BuildingControls } from '../building-controls.ts';
import type { CompanionControls } from '../companion-controls.ts';
import type { Contributions } from '../contributions.ts';
import { EffectChooser } from '../effect-chooser/effect-chooser.tsx';
import type { EffectControls } from '../effect-controls.ts';
import styles from './inventory-panel.module.css';
import { loadPanelArt } from '../panel-art.ts';
import type { ProductPreviewOpener } from '../product-preview.ts';
import { Panel } from '../panel/panel.tsx';
import type { MusicControls } from '../music-controls.ts';
import type { NewThingsControls } from '../new-things-controls.ts';
import { NewThingsCount } from '../new-things-count/new-things-count.tsx';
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
  readonly effects: EffectControls;
  readonly music: MusicControls;
  readonly newThings: NewThingsControls;
  readonly room: Room;
  readonly loadFigureImage: RoomView['loadFigureImage'];
  readonly canBuild: boolean;
  readonly wantedSection: string | undefined;
  readonly openPreview: ProductPreviewOpener;
  readonly onOpenShop: () => void;
  readonly onSell: (stack: FurnitureStack) => void;
  readonly onClose: () => void;
}

const SECTIONS = [
  { value: 'furniture', title: 'Furniture' },
  { value: 'pet', title: 'Pets' },
  { value: 'bot', title: 'Bots' },
  { value: 'badge', title: 'Badges' },
  { value: 'effect', title: 'Effects' },
] as const;

const [section, setSection] = createSignal<(typeof SECTIONS)[number]['value']>('furniture');

export const InventoryPanel = (props: InventoryPanelProps) => {
  loadPanelArt('inventory');
  createEffect(
    () => SECTIONS.find(({ value }) => value === props.wantedSection)?.value,
    (wanted) => {
      if (wanted) setSection(wanted);
    },
  );
  return (
    <Panel title="Inventory" onClose={props.onClose}>
      <div class={styles['inventory']}>
        <TabBar tabs={SECTIONS} chosen={section()} onChoose={setSection}>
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
