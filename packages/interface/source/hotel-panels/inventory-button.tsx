import type { NewThingKind, RoomVisit } from '@volt/world';
import { Show } from 'solid-js';
import type { HotelControls } from '../hotel-controls.ts';
import { NewThingsCount } from '../new-things-count/new-things-count.tsx';
import { PanelButton } from './panel-button.tsx';
import type { ToolbarToggles } from '../panel-names.ts';

interface InventoryButtonProps extends ToolbarToggles {
  readonly controls: Pick<HotelControls, 'newThings'>;
  readonly visit: RoomVisit;
}

const INVENTORY_KINDS: readonly NewThingKind[] = ['furniture', 'rental', 'pet', 'bot', 'badge'];

export const InventoryButton = (props: InventoryButtonProps) => (
  <Show when={props.visit.phase === 'inside'}>
    <PanelButton name="inventory" iconAt={[0, 0]} titleKey="toolbar.icon.label.inventory" toggles={props}>
      <NewThingsCount newThings={props.controls.newThings.newThings} kinds={INVENTORY_KINDS} />
    </PanelButton>
  </Show>
);
