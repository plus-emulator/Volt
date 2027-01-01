import type { GroupFurniture } from '@volt/world';
import { createEffect, Show } from 'solid-js';
import { MenuClosing, MenuCommand } from '../avatar-menu/menu-command.tsx';
import { MenuFrame } from '../avatar-menu/menu-frame.tsx';
import type { HotelControls } from '../hotel-controls.ts';
import { useWindowTexts } from '../window-texts.tsx';

interface GroupFurnitureMenuProps {
  readonly furniture: GroupFurniture;
  readonly controls: Pick<HotelControls, 'contents' | 'groups' | 'navigator' | 'selection' | 'view'>;
}

export const GroupFurnitureMenu = (props: GroupFurnitureMenuProps) => {
  const { contents, groups, selection, view } = props.controls;
  const close = contents.commands.closeGroup;
  const readText = useWindowTexts();
  createEffect(
    () => selection.furniture()?.id === props.furniture.furnitureId,
    (isSelected) => {
      if (!isSelected) close();
    },
  );
  return (
    <MenuClosing value={close}>
      <MenuFrame
        look="group"
        label={props.furniture.groupName}
        name={props.furniture.groupName}
        follow={(onMove) => view.followHolder({ kind: 'floor', id: props.furniture.furnitureId }, onMove)}
        onOpenName={() => {
          groups.windows.open(props.furniture.groupId);
          close();
        }}
      >
        <Show when={!props.furniture.isMember}>
          <MenuCommand onPress={() => groups.commands.join(props.furniture.groupId)}>
            {readText('widget.furniture.button.join.group')}
          </MenuCommand>
        </Show>
        <Show when={props.furniture.roomId > 0}>
          <MenuCommand onPress={() => props.controls.navigator.enterRoom(props.furniture.roomId)}>
            {readText('widget.furniture.button.go.to.group.home.room')}
          </MenuCommand>
        </Show>
        <Show when={props.furniture.hasForum}>
          <MenuCommand onPress={() => groups.forums.forumWindow.open(props.furniture.groupId)}>
            {readText('widget.furniture.button.open_group_forum')}
          </MenuCommand>
        </Show>
      </MenuFrame>
    </MenuClosing>
  );
};
