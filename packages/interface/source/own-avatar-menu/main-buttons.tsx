import { Show } from 'solid-js';
import { MenuCommand } from '../avatar-menu/menu-command.tsx';
import { SubmenuButton } from '../avatar-menu/menu-group.tsx';
import { PLAIN_DANCE_NUMBER } from '../avatar-moves.ts';
import { followCarriedItem } from '../follow-carried-item.ts';
import { followSource } from '../follow-source.ts';
import type { PeopleControls } from '../people-controls.ts';
import { useWindowTexts } from '../window-texts.tsx';
import { RearrangeButton, type RearrangeButtonProps } from './rearrange-button.tsx';

const CHANGE_NAME_LINK = 'avatareditor/namechange';
const EFFECTS_LINK = 'inventory/open/effects';

export type OwnSubmenu = 'dances' | 'expressions' | 'signs';

export interface MainButtonsProps extends RearrangeButtonProps {
  readonly people: PeopleControls;
  readonly danceNumber: number;
  readonly isRiding: boolean;
  readonly onOpenSubmenu: (submenu: OwnSubmenu) => void;
}

export const MainButtons = (props: MainButtonsProps) => {
  const { announcements, avatar, player, profile, room } = props.people;
  const readText = useWindowTexts();
  const canChangeName = followSource(player, ({ details }) => details?.canChangeName ?? false);
  const isClubMember = followSource(player, (source) => source.isClubMember);
  const canBuild = followSource(room, (source) => source.canBuild);
  const isCarrying = followCarriedItem(props.people);
  return (
    <>
      <Show when={canChangeName()}>
        <MenuCommand onPress={() => announcements.links.follow(CHANGE_NAME_LINK)}>
          <u>{readText('widget.avatar.change_name')}</u>
        </MenuCommand>
      </Show>
      <Show when={isClubMember() && canBuild()}>
        <RearrangeButton building={props.building} selection={props.selection} />
      </Show>
      <MenuCommand onPress={profile.changeFigure}>
        <u>{readText('widget.memenu.myclothes')}</u>
      </MenuCommand>
      <SubmenuButton onPress={() => props.onOpenSubmenu('expressions')}>
        {readText('infostand.link.expressions')}
      </SubmenuButton>
      <Show
        when={isClubMember()}
        fallback={
          <MenuCommand onPress={() => avatar.dance(props.danceNumber > 0 ? 0 : PLAIN_DANCE_NUMBER)}>
            {readText(props.danceNumber > 0 ? 'widget.memenu.dance.stop' : 'widget.memenu.dance')}
          </MenuCommand>
        }
      >
        <SubmenuButton onPress={() => props.onOpenSubmenu('dances')}>{readText('widget.memenu.dance')}</SubmenuButton>
      </Show>
      <SubmenuButton onPress={() => props.onOpenSubmenu('signs')}>{readText('infostand.show.signs')}</SubmenuButton>
      <Show when={isCarrying()}>
        <MenuCommand onPress={avatar.dropCarriedItem}>{readText('avatar.widget.drop_hand_item')}</MenuCommand>
      </Show>
      <Show when={!props.isRiding}>
        <MenuCommand onPress={() => announcements.links.follow(EFFECTS_LINK)}>
          <u>{readText('widget.memenu.effects')}</u>
        </MenuCommand>
      </Show>
    </>
  );
};
