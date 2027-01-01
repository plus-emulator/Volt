import { Show } from 'solid-js';
import { MenuClosing, MenuCommand } from '../avatar-menu/menu-command.tsx';
import { MenuFrame } from '../avatar-menu/menu-frame.tsx';
import type { FurnitureMenuName, SelectedFurniture } from '../building-controls.ts';
import type { HotelControls } from '../hotel-controls.ts';
import type { WindowTextKey } from '../window-text-keys/window-text-keys.ts';
import { useWindowTexts } from '../window-texts.tsx';

interface MenuWords {
  readonly title: WindowTextKey;
  readonly use: WindowTextKey;
  readonly ownUse?: WindowTextKey;
}

interface FurnitureMenuProps {
  readonly furniture: SelectedFurniture;
  readonly controls: Pick<HotelControls, 'building' | 'player' | 'selection' | 'view'>;
}

const WORDS: Readonly<Record<FurnitureMenuName, MenuWords>> = {
  friendLock: { title: 'friendfurni.context.title', use: 'friendfurni.context.use' },
  garment: { title: 'furni.generic_usable.name', use: 'widget.generic_usable.button.use' },
  mysteryBox: {
    title: 'mysterybox.context.title',
    use: 'mysterybox.context.other.use',
    ownUse: 'mysterybox.context.owner.use',
  },
  randomTeleport: { title: 'furni.random_teleport.name', use: 'widget.random_teleport.button.use' },
  seed: { title: 'furni.mnstr_seed.name', use: 'widget.monsterplant_seed.button.use' },
};

export const FurnitureMenu = (props: FurnitureMenuProps) => {
  const { building, player, selection, view } = props.controls;
  const readText = useWindowTexts();
  const isOwn = () => props.furniture.ownerId === player.details?.id;
  return (
    <MenuClosing value={selection.closeMenu}>
      <Show when={props.furniture.menu && WORDS[props.furniture.menu]}>
        {(words) => (
          <MenuFrame
            look="group"
            label={readText(words().title)}
            name={readText(words().title)}
            follow={(onMove) => view.followHolder({ kind: props.furniture.kind, id: props.furniture.id }, onMove)}
            onOpenName={undefined}
          >
            <MenuCommand onPress={() => building.use(props.furniture)}>
              {readText((isOwn() && words().ownUse) || words().use)}
            </MenuCommand>
          </MenuFrame>
        )}
      </Show>
    </MenuClosing>
  );
};
