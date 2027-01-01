import { type Avatar, isRiding } from '@volt/world';
import { createSignal, Match, Show, Switch, untrack } from 'solid-js';
import { AvatarMenu } from '../avatar-menu/avatar-menu.tsx';
import { SubmenuButton } from '../avatar-menu/menu-group.tsx';
import type { HotelControls } from '../hotel-controls.ts';
import { TargetButtons } from '../target-buttons/target-buttons.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import { DanceButtons } from './dance-buttons.tsx';
import { DismountButton } from './dismount-button.tsx';
import { ExpressionButtons } from './expression-buttons.tsx';
import { OwnMainButtons, type OwnSubmenu } from './main-buttons.tsx';
import { hasChosenEffect } from './read-effect.ts';
import { SignButtons } from './sign-buttons.tsx';

interface OwnAvatarMenuProps {
  readonly target: Avatar;
  readonly people: HotelControls;
}

export const OwnAvatarMenu = (props: OwnAvatarMenuProps) => {
  const { avatar, contributions, player, profile } = props.people;
  const readText = useWindowTexts();
  const isDancingAsMember = untrack(
    () => props.target.danceNumber > 0 && player.isClubMember && !hasChosenEffect(props.target),
  );
  const [submenu, setSubmenu] = createSignal<OwnSubmenu | undefined>(isDancingAsMember ? 'dances' : undefined);
  return (
    <AvatarMenu
      isOwn
      avatar={props.target}
      followAvatar={props.people.view.followAvatar}
      onOpenProfile={() => profile.commands.open(props.target.accountId)}
    >
      <Switch
        fallback={
          <>
            <OwnMainButtons
              people={props.people}
              danceNumber={props.target.danceNumber}
              hasEffect={hasChosenEffect(props.target)}
              isRiding={isRiding(props.target)}
              onOpenSubmenu={setSubmenu}
            />
            <DismountButton people={props.people} />
            <TargetButtons buttons={contributions.buttons.avatar} target={props.target} />
          </>
        }
      >
        <Match when={submenu() === 'expressions'}>
          <ExpressionButtons people={props.people} avatar={props.target} />
        </Match>
        <Match when={submenu() === 'dances'}>
          <DanceButtons danceNumber={props.target.danceNumber} onDance={avatar.dance} />
        </Match>
        <Match when={submenu() === 'signs'}>
          <SignButtons people={props.people} />
        </Match>
      </Switch>
      <Show when={submenu()}>
        <SubmenuButton isBack onPress={() => setSubmenu(undefined)}>
          {readText('generic.back')}
        </SubmenuButton>
      </Show>
    </AvatarMenu>
  );
};
