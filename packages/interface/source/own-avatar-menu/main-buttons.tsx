import { Show } from 'solid-js';
import { MenuCommand } from '../avatar-menu/menu-command.tsx';
import { PLAIN_DANCE_NUMBER } from '../avatar-moves.ts';
import { followCarriedItem } from '../follow-carried-item.ts';
import { followSource } from '../follow-source.ts';
import type { PeopleControls } from '../people-controls.ts';
import { PushButton } from '../push-button/push-button.tsx';
import { RANKING_LINK } from '../ranking-link.ts';
import { RearrangeButton, type RearrangeButtonProps } from './rearrange-button.tsx';

export type OwnSubmenu = 'dances' | 'expressions' | 'signs';

export interface MainButtonsProps extends RearrangeButtonProps {
  readonly people: PeopleControls;
  readonly danceNumber: number;
  readonly onChangeName: () => void;
  readonly onOpenSubmenu: (submenu: OwnSubmenu) => void;
}

export const MainButtons = (props: MainButtonsProps) => {
  const { announcements, avatar, player, profile, room } = props.people;
  const canChangeName = followSource(player, ({ details }) => details?.canChangeName ?? false);
  const isClubMember = followSource(player, (source) => source.isClubMember);
  const canBuild = followSource(room, (source) => source.canBuild);
  const isCarrying = followCarriedItem(props.people);
  const isDancing = () => props.danceNumber > 0;
  return (
    <>
      <Show when={canChangeName()}>
        <MenuCommand onPress={props.onChangeName}>
          <u>Change your name</u>
        </MenuCommand>
      </Show>
      <Show when={canBuild()}>
        <RearrangeButton building={props.building} selection={props.selection} />
      </Show>
      <MenuCommand onPress={profile.changeFigure}>
        <u>My clothes</u>
      </MenuCommand>
      <PushButton onPress={() => props.onOpenSubmenu('expressions')}>Actions</PushButton>
      <Show
        when={isClubMember()}
        fallback={
          <MenuCommand onPress={() => avatar.dance(isDancing() ? 0 : PLAIN_DANCE_NUMBER)}>
            {isDancing() ? 'Stop Dancing' : 'Dance'}
          </MenuCommand>
        }
      >
        <PushButton onPress={() => props.onOpenSubmenu('dances')}>Dance</PushButton>
      </Show>
      <PushButton onPress={() => props.onOpenSubmenu('signs')}>Signs</PushButton>
      <Show when={isCarrying()}>
        <MenuCommand onPress={avatar.dropCarriedItem}>Drop hand item</MenuCommand>
      </Show>
      <MenuCommand onPress={() => announcements.links.follow(RANKING_LINK)}>Top Badges</MenuCommand>
    </>
  );
};
