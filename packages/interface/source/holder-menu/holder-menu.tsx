import type { HolderMenu as Menu } from '@volt/world';
import { createMemo, For, Loading, Show } from 'solid-js';
import { MenuCommand } from '../avatar-menu/menu-command.tsx';
import { MenuFrame } from '../avatar-menu/menu-frame.tsx';
import type { RoomControls } from '../room-controls.ts';
import { useWindowTexts } from '../window-texts.tsx';

interface HolderMenuProps {
  readonly menu: Menu;
  readonly controls: Pick<RoomControls, 'building' | 'room' | 'selection' | 'view' | 'wiredRoom'>;
}

const HolderName = (props: HolderMenuProps) => {
  const { building, room } = props.controls;
  const describer = createMemo(() => building.loadDescriber());
  const name = (): string | undefined => {
    const { id, kind } = props.menu.holder;
    if (kind === 'avatar') return room.avatars.get(id)?.name;
    const furniture = room.findFurniture({ id, kind });
    return furniture && describer()({ kind, typeId: furniture.typeId, state: furniture.state }).title;
  };
  return <Loading>{name()}</Loading>;
};

export const HolderMenu = (props: HolderMenuProps) => {
  const readText = useWindowTexts();
  const { selection, view, wiredRoom } = props.controls;
  const { closeMenu } = wiredRoom.snapshot.clicks;
  const choose = (entryId: number): void => {
    wiredRoom.chooseMenuEntry(props.menu.holder, entryId);
    closeMenu();
  };
  const select = (): void => {
    selection.selectHolder(props.menu.holder);
    closeMenu();
  };
  return (
    <MenuFrame
      look="wired"
      label="Wired menu"
      name={<HolderName {...props} />}
      follow={(onMove) => view.followHolderFrame(props.menu.holder, onMove)}
      onOpenName={undefined}
    >
      <For each={props.menu.entries}>
        {({ id, isEnabled, text }) => (
          <MenuCommand isDisabled={!isEnabled} onPress={() => choose(id)}>
            {text}
          </MenuCommand>
        )}
      </For>
      <Show when={props.menu.canSelectHolder}>
        <MenuCommand onPress={select}>{readText('wired.context_menu.normal')}</MenuCommand>
      </Show>
    </MenuFrame>
  );
};
