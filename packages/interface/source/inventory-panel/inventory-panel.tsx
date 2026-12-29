import type { Player } from '@volt/world';
import { createSignal, For, Match, Switch } from 'solid-js';
import { BadgeBrowser } from '../badge-browser/badge-browser.tsx';
import type { BadgeControls } from '../badge-controls.ts';
import type { BuildingControls } from '../building-controls.ts';
import { Panel } from '../panel/panel.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import { FurnitureSection } from './furniture-section.tsx';
import styles from './inventory-panel.module.css';

interface InventoryPanelProps {
  readonly player: Player;
  readonly badges: BadgeControls;
  readonly building: BuildingControls;
  readonly canBuild: boolean;
  readonly onClose: () => void;
}

const SECTIONS = [
  { name: 'furniture', title: 'Furniture' },
  { name: 'badges', title: 'Badges' },
] as const;

export const InventoryPanel = (props: InventoryPanelProps) => {
  const [section, setSection] = createSignal<(typeof SECTIONS)[number]['name']>('furniture');
  return (
    <Panel title="Inventory" onClose={props.onClose}>
      <div class={styles['sections']}>
        <For each={SECTIONS}>
          {({ name, title }) => (
            <PushButton isPressed={section() === name} onPress={() => setSection(name)}>
              {title}
            </PushButton>
          )}
        </For>
      </div>
      <Switch>
        <Match when={section() === 'furniture'}>
          <FurnitureSection building={props.building} canBuild={props.canBuild} />
        </Match>
        <Match when={section() === 'badges'}>
          <BadgeBrowser accountId={props.player.details?.id ?? 0} controls={props.badges} />
        </Match>
      </Switch>
    </Panel>
  );
};
