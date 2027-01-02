import type { Avatar, FurnitureReference } from '@volt/world';
import { createMemo, lazy, Show } from 'solid-js';
import { LoadedPanel } from '../loaded-panel/loaded-panel.tsx';
import type { HotelControls } from '../hotel-controls.ts';
import { OpenBreeding } from './open-breeding.tsx';
import { OpenRoomCategory } from './open-room-category.tsx';

const FurnitureCard = lazy(() => import('../furniture-card/furniture-card.tsx'), { export: 'FurnitureCard' });
const CompanionCard = lazy(() => import('../companion-card/companion-card.tsx'), { export: 'CompanionCard' });
const SelectedPlayer = lazy(() => import('./selected-player.tsx'), { export: 'SelectedPlayer' });
const CarryingCard = lazy(() => import('./carrying-card.tsx'), { export: 'CarryingCard' });
const RearrangingMenu = lazy(() => import('../own-avatar-menu/rearranging-menu.tsx'), { export: 'RearrangingMenu' });

const identify = (avatar: Avatar | undefined): string | undefined => avatar && `${avatar.kind} ${avatar.accountId}`;

const identifyFurniture = (furniture: FurnitureReference | undefined): string | undefined =>
  furniture && `${furniture.kind} ${furniture.id}`;

const findPlayer = (avatar: Avatar | undefined): Avatar | undefined => (avatar?.kind === 'player' ? avatar : undefined);

const findCompanion = (avatar: Avatar | undefined): Avatar | undefined =>
  avatar?.kind === 'player' ? undefined : avatar;

export const SelectionCards = (props: { readonly controls: HotelControls }) => {
  const guideTexts = createMemo(() => props.controls.newcomer.loadTexts(), { lazy: true });
  return (
    <>
      <Show
        when={!props.controls.building.isCarrying() && identifyFurniture(props.controls.selection.furniture())}
        keyed
      >
        <LoadedPanel when={props.controls.selection.furniture()}>
          {(furniture) => <FurnitureCard furniture={furniture()} controls={props.controls} />}
        </LoadedPanel>
      </Show>
      <Show when={!props.controls.building.isCarrying() && identify(props.controls.selection.avatar())} keyed>
        <LoadedPanel when={findPlayer(props.controls.selection.avatar())}>
          {(target) => <SelectedPlayer target={target()} controls={props.controls} />}
        </LoadedPanel>
        <LoadedPanel when={findCompanion(props.controls.selection.avatar())}>
          {(target) => <CompanionCard target={target()} controls={props.controls} guideTexts={guideTexts} />}
        </LoadedPanel>
      </Show>
      <LoadedPanel when={props.controls.building.carrying()}>
        {(carrying) => <CarryingCard carrying={carrying()} building={props.controls.building} />}
      </LoadedPanel>
      <LoadedPanel when={props.controls.building.isRearranging() && !props.controls.selection.avatar()}>
        <RearrangingMenu controls={props.controls} />
      </LoadedPanel>
      <OpenBreeding controls={props.controls} />
      <OpenRoomCategory controls={props.controls} />
    </>
  );
};
