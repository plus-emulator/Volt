import type { NewThingKind, RoomVisit } from '@volt/world';
import { Show } from 'solid-js';
import { NewThingsCount } from '../new-things-count/new-things-count.tsx';
import type { NewThingsControls } from '../new-things-controls.ts';
import { PanelButton } from './panel-button.tsx';
import type { ToolbarToggles } from './panel-names.ts';

interface InventoryButtonProps extends ToolbarToggles {
  readonly newThings: NewThingsControls;
  readonly visit: RoomVisit;
}

const INVENTORY_KINDS: readonly NewThingKind[] = ['furniture', 'pet', 'bot', 'badge'];

export const InventoryButton = (props: InventoryButtonProps) => (
  <Show when={props.visit.phase === 'inside'}>
    <PanelButton name="inventory" iconAt={[0, 0]} titleKey="toolbar.icon.label.inventory" toggles={props}>
      <NewThingsCount newThings={props.newThings.newThings} kinds={INVENTORY_KINDS} />
    </PanelButton>
  </Show>
);
