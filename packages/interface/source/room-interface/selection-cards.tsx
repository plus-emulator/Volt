import { lazy, Loading, Show } from 'solid-js';
import { FurnitureCard } from '../furniture-card/furniture-card.tsx';
import type { RoomControls } from '../room-controls.ts';

const CompanionCard = lazy(() => import('../companion-card/companion-card.tsx'), { export: 'CompanionCard' });
const AvatarCard = lazy(() => import('../avatar-card/avatar-card.tsx'), { export: 'AvatarCard' });

interface SelectionCardsProps extends RoomControls {
  readonly canBuild: boolean;
  readonly onWhisper: (playerName: string) => void;
}

export const SelectionCards = (props: SelectionCardsProps) => (
  <>
    <Show when={!props.building.isCarrying() && props.selection.furniture()}>
      {(furniture) => (
        <FurnitureCard
          furniture={furniture()}
          building={props.building}
          canBuild={props.canBuild}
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
              loadFigureImage={props.view.loadFigureImage}
              onWhisper={props.onWhisper}
              onClose={props.selection.deselect}
            />
          </Show>
        )}
      </Show>
    </Loading>
  </>
);
