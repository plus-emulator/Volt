import { lazy, Loading, Show } from 'solid-js';
import { FurnitureCard } from '../furniture-card/furniture-card.tsx';
import type { RoomControls } from '../room-controls.ts';

const CompanionCard = lazy(() => import('../companion-card/companion-card.tsx'), { export: 'CompanionCard' });
const AvatarCard = lazy(() => import('../avatar-card/avatar-card.tsx'), { export: 'AvatarCard' });

interface SelectionCardsProps extends RoomControls {
  readonly canBuild: boolean;
}

export const SelectionCards = (props: SelectionCardsProps) => (
  <>
    <Show when={!props.building.isCarrying() && props.selection.furniture()}>
      {(furniture) => (
        <FurnitureCard
          furniture={furniture()}
          building={props.building}
          canBuild={props.canBuild}
          buttons={props.contributions.buttons.furniture}
          onOpenGroup={props.groups.commands.open}
          onClose={props.selection.deselect}
        />
      )}
    </Show>
    <Loading>
      <Show when={props.selection.avatar()}>
        {(target) => (
          <Show when={target().kind === 'player'} fallback={<CompanionCard target={target()} controls={props} />}>
            <AvatarCard
              target={target()}
              people={props}
              care={props.companions.commands.care}
              view={props.view}
              onClose={props.selection.deselect}
            />
          </Show>
        )}
      </Show>
    </Loading>
  </>
);
