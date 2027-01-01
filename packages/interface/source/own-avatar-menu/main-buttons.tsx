import { Show } from 'solid-js';
import { MenuCommand } from '../avatar-menu/menu-command.tsx';
import { SubmenuButton } from '../avatar-menu/menu-group.tsx';
import { CHANGE_NAME_LINK } from '../change-name-link.ts';
import { followCarriedItem } from '../follow-carried-item.ts';
import { followSource } from '../follow-source.ts';
import type { HotelControls } from '../hotel-controls.ts';
import { useWindowTexts } from '../window-texts.tsx';
import { DanceCommand } from './dance-command.tsx';
import { RearrangeButton } from './rearrange-button.tsx';

const EFFECTS_LINK = 'inventory/open/effects';

export type OwnSubmenu = 'dances' | 'expressions' | 'signs';

interface OwnMainButtonsProps {
  readonly controls: Pick<
    HotelControls,
    'avatar' | 'building' | 'links' | 'openPanel' | 'player' | 'room' | 'selection'
  >;
  readonly danceNumber: number;
  readonly isRiding: boolean;
  readonly hasEffect: boolean;
  readonly onOpenSubmenu: (submenu: OwnSubmenu) => void;
}

export const OwnMainButtons = (props: OwnMainButtonsProps) => {
  const { avatar, links, openPanel, player, room } = props.controls;
  const readText = useWindowTexts();
  const canChangeName = followSource(player, ({ details }) => details?.canChangeName ?? false);
  const isClubMember = followSource(player, (source) => source.isClubMember);
  const canBuild = followSource(room, (source) => source.canBuild);
  const isCarrying = followCarriedItem(props.controls);
  return (
    <>
      <Show when={canChangeName()}>
        <MenuCommand onPress={() => links.follow(CHANGE_NAME_LINK)}>
          <u>{readText('widget.avatar.change_name')}</u>
        </MenuCommand>
      </Show>
      <Show when={isClubMember() && canBuild()}>
        <RearrangeButton building={props.controls.building} selection={props.controls.selection} />
      </Show>
      <MenuCommand onPress={() => openPanel('figure')}>
        <u>{readText('widget.memenu.myclothes')}</u>
      </MenuCommand>
      <SubmenuButton onPress={() => props.onOpenSubmenu('expressions')}>
        {readText('infostand.link.expressions')}
      </SubmenuButton>
      <Show when={!props.isRiding}>
        <DanceCommand
          avatar={avatar}
          danceNumber={props.danceNumber}
          hasEffect={props.hasEffect}
          isClubMember={isClubMember()}
          onOpenDances={() => props.onOpenSubmenu('dances')}
        />
      </Show>
      <SubmenuButton onPress={() => props.onOpenSubmenu('signs')}>{readText('infostand.show.signs')}</SubmenuButton>
      <Show when={isCarrying()}>
        <MenuCommand onPress={avatar.dropCarriedItem}>{readText('avatar.widget.drop_hand_item')}</MenuCommand>
      </Show>
      <Show when={!props.isRiding}>
        <MenuCommand onPress={() => links.follow(EFFECTS_LINK)}>
          <u>{readText('widget.memenu.effects')}</u>
        </MenuCommand>
      </Show>
    </>
  );
};
