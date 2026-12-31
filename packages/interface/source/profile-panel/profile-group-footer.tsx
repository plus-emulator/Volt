import type { GroupDetails, GroupRole, Player } from '@volt/world';
import { Match, Show, Switch } from 'solid-js';
import type { GroupControls } from '../group-controls.ts';
import { createJoining } from '../group-panel/create-joining.ts';
import { GroupDeparture } from '../group-panel/group-departure.tsx';
import { LookButton } from '../look-button/look-button.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './profile-group-details.module.css';

interface ProfileGroupFooterProps {
  readonly details: GroupDetails;
  readonly controls: GroupControls;
  readonly player: Player;
}

const ROLE_IMAGES: Readonly<Partial<Record<GroupRole, { readonly name: string; readonly title: string }>>> = {
  owner: { name: 'group_icon_big_owner', title: 'Group owner' },
  administrator: { name: 'group_icon_big_admin', title: 'Administrator' },
  member: { name: 'group_icon_big_member', title: 'Member' },
};

export const ProfileGroupFooter = (props: ProfileGroupFooterProps) => {
  const readText = useWindowTexts();
  const { isAsked, join } = createJoining(props, props.controls.commands.join);
  const canLeave = () => props.details.role === 'member' || props.details.role === 'administrator';
  const isStranger = () => props.details.role === 'none';
  return (
    <footer class={styles['footer']}>
      <Show when={ROLE_IMAGES[props.details.role]}>
        {(role) => (
          <img src={props.controls.locateImage(`guilds/${role().name}.png`)} alt={role().title} title={role().title} />
        )}
      </Show>
      <Switch>
        <Match when={canLeave()}>
          <GroupDeparture details={props.details} controls={props.controls} player={props.player}>
            {(depart) => (
              <LookButton look="thick" onPress={depart}>
                {readText('group.leave')}
              </LookButton>
            )}
          </GroupDeparture>
        </Match>
        <Match when={props.details.role === 'requested'}>{readText('group.membershippending')}</Match>
        <Match when={isStranger() && props.details.access === 'open'}>
          <LookButton look="thick" isDisabled={isAsked()} onPress={join}>
            {readText('group.join')}
          </LookButton>
        </Match>
        <Match when={isStranger() && props.details.access === 'request'}>
          <span class={styles['request']}>
            <LookButton look="thick" onPress={join}>
              {readText('group.requestmembership')}
            </LookButton>
          </span>
        </Match>
      </Switch>
    </footer>
  );
};
