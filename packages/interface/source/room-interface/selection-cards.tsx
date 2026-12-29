import type { Avatar, FurnitureReference } from '@volt/world';
import { lazy, Show } from 'solid-js';
import { LoadedPanel } from '../loaded-panel/loaded-panel.tsx';
import type { RoomControls } from '../room-controls.ts';

const FurnitureCard = lazy(() => import('../furniture-card/furniture-card.tsx'), { export: 'FurnitureCard' });
const CompanionCard = lazy(() => import('../companion-card/companion-card.tsx'), { export: 'CompanionCard' });
const SelectedPlayer = lazy(() => import('./selected-player.tsx'), { export: 'SelectedPlayer' });
const CarryingCard = lazy(() => import('./carrying-card.tsx'), { export: 'CarryingCard' });
const RearrangingMenu = lazy(() => import('../own-avatar-menu/rearranging-menu.tsx'), { export: 'RearrangingMenu' });

const identify = (avatar: Avatar | undefined): string | undefined => avatar && `${avatar.kind} ${avatar.accountId}`;

const identifyFurniture = (furniture: FurnitureReference | undefined): string | undefined =>
  furniture && `${furniture.kind} ${furniture.id}`;

export const SelectionCards = (props: RoomControls) => (
  <>
    <LoadedPanel>
      <Show when={!props.building.isCarrying() && identifyFurniture(props.selection.furniture())} keyed>
        <Show when={props.selection.furniture()}>
          {(furniture) => <FurnitureCard furniture={furniture()} controls={props} />}
        </Show>
      </Show>
    </LoadedPanel>
    <LoadedPanel>
      <Show when={!props.building.isCarrying() && identify(props.selection.avatar())} keyed>
        <Show when={props.selection.avatar()}>
          {(target) => (
            <Show when={target().kind === 'player'} fallback={<CompanionCard target={target()} controls={props} />}>
              <SelectedPlayer target={target()} controls={props} />
            </Show>
          )}
        </Show>
      </Show>
    </LoadedPanel>
    <LoadedPanel>
      <Show when={props.building.carrying()}>
        {(carrying) => <CarryingCard carrying={carrying()} building={props.building} />}
      </Show>
    </LoadedPanel>
    <LoadedPanel>
      <Show when={props.building.isRearranging() && !props.selection.avatar()}>
        <RearrangingMenu {...props} />
      </Show>
    </LoadedPanel>
  </>
);
