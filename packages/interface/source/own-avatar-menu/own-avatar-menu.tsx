import { type Avatar, isRiding } from '@volt/world';
import { createSignal, Match, Show, Switch, untrack } from 'solid-js';
import { AvatarMenu } from '../avatar-menu/avatar-menu.tsx';
import type { PetCare } from '../companion-controls.ts';
import { SubmenuButton } from '../avatar-menu/menu-group.tsx';
import type { RoomView } from '../room-view.ts';
import { TargetButtons } from '../target-buttons/target-buttons.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import { DanceButtons } from './dance-buttons.tsx';
import { DismountButton } from './dismount-button.tsx';
import { ExpressionButtons } from './expression-buttons.tsx';
import { OwnMainButtons, type OwnMainButtonsProps, type OwnSubmenu } from './main-buttons.tsx';
import { hasChosenEffect } from './read-effect.ts';
import { SignButtons } from './sign-buttons.tsx';

interface OwnAvatarMenuProps
  extends Omit<OwnMainButtonsProps, 'danceNumber' | 'hasEffect' | 'isRiding' | 'onOpenSubmenu'> {
  readonly target: Avatar;
  readonly care: PetCare;
  readonly followAvatar: RoomView['followAvatar'];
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
      followAvatar={props.followAvatar}
      onOpenProfile={() => profile.open(props.target.accountId)}
    >
      <Switch
        fallback={
          <>
            <OwnMainButtons
              {...props}
              danceNumber={props.target.danceNumber}
              hasEffect={hasChosenEffect(props.target)}
              isRiding={isRiding(props.target)}
              onOpenSubmenu={setSubmenu}
            />
            <DismountButton people={props.people} care={props.care} />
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
