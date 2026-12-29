import type { Avatar } from '@volt/world';
import { lazy, Loading, Show } from 'solid-js';
import type { RoomControls } from '../room-controls.ts';

const FurnitureCard = lazy(() => import('../furniture-card/furniture-card.tsx'), { export: 'FurnitureCard' });
const CompanionCard = lazy(() => import('../companion-card/companion-card.tsx'), { export: 'CompanionCard' });
const SelectedPlayer = lazy(() => import('./selected-player.tsx'), { export: 'SelectedPlayer' });

interface SelectionCardsProps extends RoomControls {
  readonly canBuild: boolean;
}

const identify = (avatar: Avatar | undefined): string | undefined => avatar && `${avatar.kind} ${avatar.accountId}`;

export const SelectionCards = (props: SelectionCardsProps) => (
  <>
    <Loading>
      <Show when={!props.building.isCarrying() && props.selection.furniture()}>
        {(furniture) => <FurnitureCard furniture={furniture()} controls={props} canBuild={props.canBuild} />}
      </Show>
    </Loading>
    <Loading>
      <Show when={!props.building.isCarrying() && identify(props.selection.avatar())} keyed>
        <Show when={props.selection.avatar()}>
          {(target) => (
            <Show when={target().kind === 'player'} fallback={<CompanionCard target={target()} controls={props} />}>
              <SelectedPlayer target={target()} controls={props} />
            </Show>
          )}
        </Show>
      </Show>
    </Loading>
  </>
);
