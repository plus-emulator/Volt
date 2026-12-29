import type { Avatar, FurnitureReference } from '@volt/world';
import { lazy, Show } from 'solid-js';
import { followSource } from '../follow-source.ts';
import { LoadedPanel } from '../loaded-panel/loaded-panel.tsx';
import type { RoomControls } from '../room-controls.ts';

const FurnitureCard = lazy(() => import('../furniture-card/furniture-card.tsx'), { export: 'FurnitureCard' });
const CompanionCard = lazy(() => import('../companion-card/companion-card.tsx'), { export: 'CompanionCard' });
const SelectedPlayer = lazy(() => import('./selected-player.tsx'), { export: 'SelectedPlayer' });
const CarryingCard = lazy(() => import('./carrying-card.tsx'), { export: 'CarryingCard' });
const BreedingResult = lazy(() => import('../breeding-result/breeding-result.tsx'), { export: 'BreedingResult' });
const RearrangingMenu = lazy(() => import('../own-avatar-menu/rearranging-menu.tsx'), { export: 'RearrangingMenu' });

const identify = (avatar: Avatar | undefined): string | undefined => avatar && `${avatar.kind} ${avatar.accountId}`;

const identifyFurniture = (furniture: FurnitureReference | undefined): string | undefined =>
  furniture && `${furniture.kind} ${furniture.id}`;

const findPlayer = (avatar: Avatar | undefined): Avatar | undefined => (avatar?.kind === 'player' ? avatar : undefined);

const findCompanion = (avatar: Avatar | undefined): Avatar | undefined =>
  avatar?.kind === 'player' ? undefined : avatar;

export const SelectionCards = (props: RoomControls) => {
  const bredSeeds = followSource(props.companions.companions, ({ bredSeeds: seeds }) => seeds);
  return (
    <>
      <Show when={!props.building.isCarrying() && identifyFurniture(props.selection.furniture())} keyed>
        <LoadedPanel when={props.selection.furniture()}>
          {(furniture) => <FurnitureCard furniture={furniture()} controls={props} />}
        </LoadedPanel>
      </Show>
      <Show when={!props.building.isCarrying() && identify(props.selection.avatar())} keyed>
        <LoadedPanel when={findPlayer(props.selection.avatar())}>
          {(target) => <SelectedPlayer target={target()} controls={props} />}
        </LoadedPanel>
        <LoadedPanel when={findCompanion(props.selection.avatar())}>
          {(target) => <CompanionCard target={target()} controls={props} />}
        </LoadedPanel>
      </Show>
      <LoadedPanel when={props.building.carrying()}>
        {(carrying) => <CarryingCard carrying={carrying()} building={props.building} />}
      </LoadedPanel>
      <LoadedPanel when={props.building.isRearranging() && !props.selection.avatar()}>
        <RearrangingMenu {...props} />
      </LoadedPanel>
      <LoadedPanel when={bredSeeds().length > 0 && bredSeeds()}>
        {(seeds) => <BreedingResult seeds={seeds()} controls={props} />}
      </LoadedPanel>
    </>
  );
};
