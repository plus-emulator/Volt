import type { GroupDetails, GroupRole, Player } from '@volt/world';
import { Match, Show, Switch } from 'solid-js';
import type { GroupControls } from '../group-controls.ts';
import { createJoining } from '../group-panel/create-joining.ts';
import { GroupDeparture } from '../group-panel/group-departure.tsx';
import { findMembershipOffer } from '../group-panel/membership-offer.ts';
import { LookButton } from '../look-button/look-button.tsx';
import type { WindowTextKey } from '../window-text-keys/window-text-keys.ts';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './profile-group-details.module.css';

interface ProfileGroupFooterProps {
  readonly details: GroupDetails;
  readonly controls: GroupControls;
  readonly player: Player;
}

const ROLE_IMAGES: Readonly<Partial<Record<GroupRole, { readonly name: string; readonly titleKey: WindowTextKey }>>> = {
  owner: { name: 'group_icon_big_owner', titleKey: 'group.members.owner' },
  administrator: { name: 'group_icon_big_admin', titleKey: 'group.admin' },
  member: { name: 'group_icon_big_member', titleKey: 'group.member' },
};

export const ProfileGroupFooter = (props: ProfileGroupFooterProps) => {
  const readText = useWindowTexts();
  const { isAsked, join } = createJoining(props, props.controls.commands.join);
  const offer = () => findMembershipOffer(props.details);
  return (
    <footer class={styles['footer']}>
      <Show when={ROLE_IMAGES[props.details.role]}>
        {(role) => (
          <img
            src={props.controls.locateImage(`guilds/${role().name}.png`)}
            alt={readText(role().titleKey)}
            title={readText(role().titleKey)}
          />
        )}
      </Show>
      <Switch>
        <Match when={offer() === 'leave'}>
          <GroupDeparture details={props.details} controls={props.controls} player={props.player}>
            {(depart) => (
              <LookButton look="thick" onPress={depart}>
                {readText('group.leave')}
              </LookButton>
            )}
          </GroupDeparture>
        </Match>
        <Match when={offer() === 'pending'}>{readText('group.membershippending')}</Match>
        <Match when={offer() === 'join'}>
          <LookButton look="thick" isDisabled={isAsked()} onPress={join}>
            {readText('group.join')}
          </LookButton>
        </Match>
        <Match when={offer() === 'request'}>
          <span class={styles['request']}>
            <LookButton look="thick" isDisabled={isAsked()} onPress={join}>
              {readText('group.requestmembership')}
            </LookButton>
          </span>
        </Match>
      </Switch>
    </footer>
  );
};
