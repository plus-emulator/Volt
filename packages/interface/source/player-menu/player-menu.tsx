import { type Avatar, findAvatarPermissions } from '@volt/world';
import { createSignal, Match, Show, Switch } from 'solid-js';
import { AvatarMenu } from '../avatar-menu/avatar-menu.tsx';
import { ModerationCommands, SubmenuButton } from '../avatar-menu/menu-group.tsx';
import { followSource } from '../follow-source.ts';
import type { PeopleControls } from '../people-controls.ts';
import { RelationshipMark } from '../relationship-icon/relationship-mark.tsx';
import type { RoomView } from '../room-view.ts';
import { useWindowTexts } from '../window-texts.tsx';
import { AmbassadorButtons } from './ambassador-buttons.tsx';
import { GroupInviteButton } from './group-invite-button.tsx';
import { MainButtons } from './main-buttons.tsx';
import { ModerationButtons } from './moderation-buttons.tsx';
import type { PlayerSubmenu } from './player-submenu.ts';
import { RelationshipButtons } from './relationship-buttons.tsx';

interface PlayerMenuProps {
  readonly target: Avatar;
  readonly people: PeopleControls;
  readonly followAvatar: RoomView['followAvatar'];
}

export const PlayerMenu = (props: PlayerMenuProps) => {
  const [submenu, setSubmenu] = createSignal<PlayerSubmenu | undefined>();
  const permissions = followSource(props.people.room, (room) => findAvatarPermissions(room, props.target));
  const readText = useWindowTexts();
  const ActionsButton = () => (
    <SubmenuButton isBack onPress={() => setSubmenu(undefined)}>
      {readText('infostand.link.actions')}
    </SubmenuButton>
  );
  return (
    <AvatarMenu
      avatar={props.target}
      followAvatar={props.followAvatar}
      mark={<RelationshipMark friends={props.people.friends.friends} accountId={props.target.accountId} />}
      onOpenProfile={() => props.people.profile.open(props.target.accountId)}
    >
      <Switch>
        <Match when={submenu() === undefined}>
          <MainButtons
            people={props.people}
            target={props.target}
            permissions={permissions()}
            onOpenSubmenu={setSubmenu}
          />
        </Match>
        <Match when={submenu() === 'relationship'}>
          <RelationshipButtons friendId={props.target.accountId} controls={props.people.friends} />
          <ActionsButton />
        </Match>
        <Match when={submenu() === 'ambassador'}>
          <ActionsButton />
          <ModerationCommands>
            <AmbassadorButtons people={props.people} accountId={props.target.accountId} permissions={permissions()} />
          </ModerationCommands>
        </Match>
        <Match when={submenu()}>
          <Show when={submenu() === 'moderation'}>
            <GroupInviteButton people={props.people} target={props.target} />
          </Show>
          <ModerationCommands>
            <ModerationButtons
              submenu={submenu()}
              people={props.people}
              target={props.target}
              permissions={permissions()}
              onOpenSubmenu={setSubmenu}
            />
          </ModerationCommands>
          <ActionsButton />
        </Match>
      </Switch>
    </AvatarMenu>
  );
};
