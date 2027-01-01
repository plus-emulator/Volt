import { type Avatar, type AvatarPermissions, findAvatarPermissions } from '@volt/world';
import { createMemo, createSignal, Match, Switch } from 'solid-js';
import { AvatarMenu } from '../avatar-menu/avatar-menu.tsx';
import { SubmenuButton } from '../avatar-menu/menu-group.tsx';
import { followSource } from '../follow-source.ts';
import { hasSameItems } from '../has-same-items.ts';
import type { HotelControls } from '../hotel-controls.ts';
import { RelationshipMark } from '../relationship-icon/relationship-mark.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import { AmbassadorButtons } from './ambassador-buttons.tsx';
import { PlayerMainButtons } from './main-buttons.tsx';
import { ModerationButtons } from './moderation-buttons.tsx';
import type { PlayerSubmenu } from './player-submenu.ts';
import { RelationshipButtons } from './relationship-buttons.tsx';

interface PlayerMenuProps {
  readonly target: Avatar;
  readonly controls: HotelControls;
}

const hasSamePermissions = (before: AvatarPermissions, after: AvatarPermissions): boolean =>
  hasSameItems(Object.values(before), Object.values(after));

export const PlayerMenu = (props: PlayerMenuProps) => {
  const [submenu, setSubmenu] = createSignal<PlayerSubmenu | undefined>();
  const foundPermissions = followSource(props.controls.room, (room) => findAvatarPermissions(room, props.target));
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
      followAvatar={props.controls.view.followAvatar}
      mark={<RelationshipMark friends={props.controls.friends.friends} accountId={props.target.accountId} />}
      onOpenProfile={() => props.controls.profile.commands.open(props.target.accountId)}
    >
      <Switch>
        <Match when={submenu() === undefined}>
          <PlayerMainButtons
            controls={props.controls}
            target={props.target}
            permissions={permissions()}
            onOpenSubmenu={setSubmenu}
          />
        </Match>
        <Match when={submenu() === 'relationship'}>
          <RelationshipButtons friendId={props.target.accountId} controls={props.controls.friends} />
          <ActionsButton />
        </Match>
        <Match when={submenu() === 'ambassador'}>
          <ActionsButton />
          <AmbassadorButtons controls={props.controls} accountId={props.target.accountId} permissions={permissions()} />
        </Match>
        <Match when={submenu()}>
          <ModerationButtons
            submenu={submenu()}
            controls={props.controls}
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
