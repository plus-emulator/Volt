import type { GroupFurnitureContent } from '@volt/world';
import { createEffect, Show } from 'solid-js';
import { MenuClosing, MenuCommand } from '../avatar-menu/menu-command.tsx';
import { MenuFrame } from '../avatar-menu/menu-frame.tsx';
import type { RoomControls } from '../room-controls.ts';
import { useWindowTexts } from '../window-texts.tsx';

interface GroupFurnitureMenuProps {
  readonly furniture: GroupFurnitureContent;
  readonly controls: RoomControls;
  readonly onEnterRoom: (roomId: number) => void;
}

export const GroupFurnitureMenu = (props: GroupFurnitureMenuProps) => {
  const { contents, groups, selection, view } = props.controls;
  const { close } = contents.contents;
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
          groups.commands.open(props.furniture.groupId);
          close();
        }}
      >
        <Show when={!props.furniture.isMember}>
          <MenuCommand onPress={() => groups.commands.join(props.furniture.groupId)}>
            {readText('widget.furniture.button.join.group')}
          </MenuCommand>
        </Show>
        <Show when={props.furniture.roomId > 0}>
          <MenuCommand onPress={() => props.onEnterRoom(props.furniture.roomId)}>
            {readText('widget.furniture.button.go.to.group.home.room')}
          </MenuCommand>
        </Show>
        <Show when={props.furniture.hasForum}>
          <MenuCommand onPress={() => groups.forums.commands.open(props.furniture.groupId)}>
            {readText('widget.furniture.button.open_group_forum')}
          </MenuCommand>
        </Show>
      </MenuFrame>
    </MenuClosing>
  );
};
