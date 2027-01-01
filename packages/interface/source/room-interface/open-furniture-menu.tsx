import { lazy, Show } from 'solid-js';
import { followSource } from '../follow-source.ts';
import { LoadedPanel } from '../loaded-panel/loaded-panel.tsx';
import type { HotelControls } from '../hotel-controls.ts';

const FurnitureMenu = lazy(() => import('../furniture-menu/furniture-menu.tsx'), { export: 'FurnitureMenu' });
const GroupFurnitureMenu = lazy(() => import('../group-furniture-menu/group-furniture-menu.tsx'), {
  export: 'GroupFurnitureMenu',
});

interface OpenFurnitureMenuProps {
  readonly controls: Pick<
    HotelControls,
    'building' | 'contents' | 'groups' | 'navigator' | 'player' | 'selection' | 'view'
  >;
}

export const OpenFurnitureMenu = (props: OpenFurnitureMenuProps) => {
  const { building, contents, selection } = props.controls;
  const group = followSource(contents.contents, (source) => source.group);
  const canShow = () => !building.isCarrying() && !building.isRearranging();
  const findMenu = () => (selection.isMenuOpen() ? selection.furniture()?.menu : undefined);
  return (
    <>
      <LoadedPanel when={canShow() && group()}>
        {(furniture) => <GroupFurnitureMenu furniture={furniture()} {...props} />}
      </LoadedPanel>
      <Show when={canShow() && findMenu() && selection.furniture()?.id} keyed>
        <LoadedPanel when={selection.furniture()}>
          {(furniture) => <FurnitureMenu furniture={furniture()} controls={props.controls} />}
        </LoadedPanel>
      </Show>
    </>
  );
};
