import type { GroupDetails, Player } from '@volt/world';
import { Show } from 'solid-js';
import type { GroupControls } from '../group-controls.ts';
import { GroupDeparture } from '../group-panel/group-departure.tsx';
import { LinkButton } from '../link-button/link-button.tsx';
import type { LinkControls } from '../link-controls.ts';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './profile-group-details.module.css';

interface ProfileGroupLinksProps {
  readonly details: GroupDetails;
  readonly controls: GroupControls;
  readonly links: LinkControls;
  readonly player: Player;
  readonly onEnterRoom: (roomId: number) => void;
}

const GROUP_FURNITURE_LINK = 'catalog/open/guild_custom_furni';

export const ProfileGroupLinks = (props: ProfileGroupLinksProps) => {
  const { forums, windows } = props.controls;
  const readText = useWindowTexts();
  return (
    <div class={styles['links']}>
      <div class={styles['counts']}>
        <LinkButton
          onPress={() => windows.openPart({ groupId: props.details.id, part: 'members', filter: 'everyone' })}
        >
          <b>{readText('group.membercount', { totalMembers: props.details.memberCount })}</b>
        </LinkButton>
        <Show when={props.details.requestCount > 0}>
          <LinkButton
            onPress={() => windows.openPart({ groupId: props.details.id, part: 'members', filter: 'requested' })}
          >
            <b>{readText('group.pendingmembercount', { amount: props.details.requestCount })}</b>
          </LinkButton>
        </Show>
        <Show when={props.details.role === 'owner'}>
          <LinkButton onPress={() => windows.openPart({ groupId: props.details.id, part: 'management' })}>
            {readText('group.manage')}
          </LinkButton>
          <GroupDeparture details={props.details} controls={props.controls} player={props.player}>
            {(depart) => <LinkButton onPress={depart}>{readText('group.delete')}</LinkButton>}
          </GroupDeparture>
        </Show>
      </div>
      <div class={styles['places']}>
        <Show when={props.details.roomId > 0}>
          <LinkButton onPress={() => props.onEnterRoom(props.details.roomId)}>
            {readText('group.linktobase', { room_name: props.details.roomName })}
          </LinkButton>
        </Show>
        <LinkButton onPress={() => props.links.follow(GROUP_FURNITURE_LINK)}>{readText('group.buyfurni')}</LinkButton>
        <Show when={props.details.canInvite}>
          <LinkButton onPress={() => windows.openPart({ groupId: props.details.id, part: 'invitation' })}>
            {readText('groups.invite_friends.title')}
          </LinkButton>
        </Show>
        <Show when={props.details.hasForum}>
          <LinkButton onPress={() => forums.forumWindow.open(props.details.id)}>
            {readText('group.showforum')}
          </LinkButton>
        </Show>
      </div>
    </div>
  );
};
