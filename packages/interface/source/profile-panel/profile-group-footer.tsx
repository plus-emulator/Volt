import type { GroupDetails, GroupRole } from '@volt/world';
import { Match, Show, Switch } from 'solid-js';
import { createJoining } from '../group-membership/create-joining.ts';
import { GroupDeparture } from '../group-membership/group-departure.tsx';
import { findMembershipStep } from '../group-membership/membership-step.ts';
import type { HotelControls } from '../hotel-controls.ts';
import { LookButton } from '../look-button/look-button.tsx';
import type { WindowTextKey } from '../window-text-keys/window-text-keys.ts';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './profile-group-details.module.css';

interface ProfileGroupFooterProps {
  readonly details: GroupDetails;
  readonly controls: Pick<HotelControls, 'groups' | 'locateImage' | 'player'>;
}

const ROLE_IMAGES: Readonly<Partial<Record<GroupRole, { readonly name: string; readonly titleKey: WindowTextKey }>>> = {
  owner: { name: 'group_icon_big_owner', titleKey: 'group.members.owner' },
  administrator: { name: 'group_icon_big_admin', titleKey: 'group.admin' },
  member: { name: 'group_icon_big_member', titleKey: 'group.member' },
};

export const ProfileGroupFooter = (props: ProfileGroupFooterProps) => {
  const readText = useWindowTexts();
  const { isAsked, join } = createJoining(props);
  const step = () => findMembershipStep(props.details);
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
        <Match when={step() === 'leave'}>
          <GroupDeparture details={props.details} controls={props.controls.groups} player={props.controls.player}>
            {(depart) => (
              <LookButton look="thick" onPress={depart}>
                {readText('group.leave')}
              </LookButton>
            )}
          </GroupDeparture>
        </Match>
        <Match when={step() === 'pending'}>{readText('group.membershippending')}</Match>
        <Match when={step() === 'join'}>
          <LookButton look="thick" isDisabled={isAsked()} onPress={join}>
            {readText('group.join')}
          </LookButton>
        </Match>
        <Match when={step() === 'request'}>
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
