import { type Avatar, findAvatarPermissions } from '@volt/world';
import { createSignal, Match, Switch } from 'solid-js';
import { AvatarMenu } from '../avatar-menu/avatar-menu.tsx';
import { MenuGroup } from '../avatar-menu/menu-group.tsx';
import { BackButton } from '../avatar-menu/submenu-button.tsx';
import { followSource } from '../follow-source.ts';
import type { PeopleControls } from '../people-controls.ts';
import type { RoomView } from '../room-view.ts';
import { ModerationButtons } from './moderation-buttons.tsx';
import type { PlayerSubmenu } from './player-submenu.ts';
import { RelationshipButtons } from './relationship-buttons.tsx';
import { SocialButtons } from './social-buttons.tsx';

interface PlayerMenuProps {
  readonly target: Avatar;
  readonly people: PeopleControls;
  readonly followAvatar: RoomView['followAvatar'];
}

export const PlayerMenu = (props: PlayerMenuProps) => {
  const [submenu, setSubmenu] = createSignal<PlayerSubmenu | undefined>();
  const permissions = followSource(props.people.room, (room) => findAvatarPermissions(room, props.target));
  return (
    <AvatarMenu
      avatar={props.target}
      followAvatar={props.followAvatar}
      onOpenProfile={() => props.people.profile.open(props.target.accountId)}
    >
      <Switch>
        <Match when={submenu() === undefined}>
          <SocialButtons
            people={props.people}
            target={props.target}
            permissions={permissions()}
            onOpenSubmenu={setSubmenu}
          />
        </Match>
        <Match when={submenu() === 'relationship'}>
          <RelationshipButtons friendId={props.target.accountId} controls={props.people.friends} />
          <BackButton onPress={() => setSubmenu(undefined)} />
        </Match>
        <Match when={submenu()}>
          <MenuGroup look="restraints">
            <ModerationButtons
              submenu={submenu()}
              people={props.people}
              accountId={props.target.accountId}
              permissions={permissions()}
              onOpenSubmenu={setSubmenu}
            />
          </MenuGroup>
          <BackButton onPress={() => setSubmenu((shown) => (shown === 'moderation' ? undefined : 'moderation'))} />
        </Match>
      </Switch>
    </AvatarMenu>
  );
};
