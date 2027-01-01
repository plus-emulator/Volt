import { type Avatar, type AvatarPermissions, findAvatarPermissions } from '@volt/world';
import { createMemo, createSignal, Match, Switch } from 'solid-js';
import { AvatarMenu } from '../avatar-menu/avatar-menu.tsx';
import { SubmenuButton } from '../avatar-menu/menu-group.tsx';
import { followSource } from '../follow-source.ts';
import { hasSameItems } from '../has-same-items.ts';
import type { PeopleControls } from '../people-controls.ts';
import { RelationshipMark } from '../relationship-icon/relationship-mark.tsx';
import type { RoomView } from '../room-view.ts';
import { useWindowTexts } from '../window-texts.tsx';
import { AmbassadorButtons } from './ambassador-buttons.tsx';
import { PlayerMainButtons } from './main-buttons.tsx';
import { ModerationButtons } from './moderation-buttons.tsx';
import type { PlayerSubmenu } from './player-submenu.ts';
import { RelationshipButtons } from './relationship-buttons.tsx';

interface PlayerMenuProps {
  readonly target: Avatar;
  readonly people: PeopleControls;
  readonly followAvatar: RoomView['followAvatar'];
}

const hasSamePermissions = (before: AvatarPermissions, after: AvatarPermissions): boolean =>
  hasSameItems(Object.values(before), Object.values(after));

export const PlayerMenu = (props: PlayerMenuProps) => {
  const [submenu, setSubmenu] = createSignal<PlayerSubmenu | undefined>();
  const foundPermissions = followSource(props.people.room, (room) => findAvatarPermissions(room, props.target));
  const permissions = createMemo(() => foundPermissions(), { equals: hasSamePermissions });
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
          <PlayerMainButtons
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
          <AmbassadorButtons people={props.people} accountId={props.target.accountId} permissions={permissions()} />
        </Match>
        <Match when={submenu()}>
          <ModerationButtons
            submenu={submenu()}
            people={props.people}
            target={props.target}
            permissions={permissions()}
            onOpenSubmenu={setSubmenu}
          />
          <ActionsButton />
        </Match>
      </Switch>
    </AvatarMenu>
  );
};
