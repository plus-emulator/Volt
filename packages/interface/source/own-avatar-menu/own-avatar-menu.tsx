import type { Avatar } from '@volt/world';
import { createSignal, Match, Show, Switch } from 'solid-js';
import { AvatarMenu } from '../avatar-menu/avatar-menu.tsx';
import { BackButton } from '../avatar-menu/submenu-button.tsx';
import type { PetCare } from '../companion-controls.ts';
import { followSource } from '../follow-source.ts';
import { followCarriedItem } from '../follow-carried-item.ts';
import type { PeopleControls } from '../people-controls.ts';
import { PushButton } from '../push-button/push-button.tsx';
import type { RoomView } from '../room-view.ts';
import { TargetButtons } from '../target-buttons/target-buttons.tsx';
import { DanceButtons } from './dance-buttons.tsx';
import { DismountButton } from './dismount-button.tsx';
import { ExpressionButtons } from './expression-buttons.tsx';
import { MainButtons, type OwnSubmenu } from './main-buttons.tsx';
import { RearrangeButton, type RearrangeButtonProps } from './rearrange-button.tsx';
import { SignButtons } from './sign-buttons.tsx';

interface OwnAvatarMenuProps extends RearrangeButtonProps {
  readonly target: Avatar;
  readonly people: PeopleControls;
  readonly care: PetCare;
  readonly followAvatar: RoomView['followAvatar'];
}

export const OwnAvatarMenu = (props: OwnAvatarMenuProps) => {
  const { avatar, contributions, player, profile } = props.people;
  const [submenu, setSubmenu] = createSignal<OwnSubmenu | undefined>();
  const isCarrying = followCarriedItem(props.people);
  const canBuild = followSource(props.people.room, (room) => room.canBuild);
  return (
    <AvatarMenu
      avatar={props.target}
      followAvatar={props.followAvatar}
      onOpenProfile={() => profile.open(props.target.accountId)}
    >
      <Switch
        fallback={
          <>
            <MainButtons people={props.people} onOpenSubmenu={setSubmenu} />
            <Show when={canBuild()}>
              <RearrangeButton building={props.building} selection={props.selection} />
            </Show>
            <Show when={isCarrying()}>
              <PushButton onPress={avatar.dropCarriedItem}>Drop hand item</PushButton>
            </Show>
            <DismountButton people={props.people} care={props.care} />
            <TargetButtons buttons={contributions.buttons.avatar} target={props.target} />
          </>
        }
      >
        <Match when={submenu() === 'expressions'}>
          <ExpressionButtons player={player} posture={props.target.posture} controls={avatar} />
        </Match>
        <Match when={submenu() === 'dances'}>
          <DanceButtons player={player} danceNumber={props.target.danceNumber} onDance={avatar.dance} />
        </Match>
        <Match when={submenu() === 'signs'}>
          <SignButtons onShow={(signNumber) => avatar.express({ name: 'sign', signNumber })} />
        </Match>
      </Switch>
      <Show when={submenu()}>
        <BackButton onPress={() => setSubmenu(undefined)} />
      </Show>
    </AvatarMenu>
  );
};
