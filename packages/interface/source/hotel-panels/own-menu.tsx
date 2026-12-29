import type { Player } from '@volt/world';
import { Show } from 'solid-js';
import { CountBadge } from '../count-badge/count-badge.tsx';
import { followSource } from '../follow-source.ts';
import type { GroupControls } from '../group-controls.ts';
import { IconChoice } from '../icon-choice/icon-choice.tsx';
import { MeMenu } from '../me-menu/me-menu.tsx';
import type { NavigatorControls } from '../navigator-controls.ts';
import type { ProfileControls } from '../profile-controls.ts';
import type { RoomSelection } from '../room-selection.ts';
import type { RoomView } from '../room-view.ts';
import type { PanelToggles } from './panel-names.ts';

interface OwnMenuProps extends PanelToggles {
  readonly groups: GroupControls;
  readonly navigation: NavigatorControls;
  readonly player: Player;
  readonly profile: ProfileControls;
  readonly view: RoomView;
  readonly selection: RoomSelection;
  readonly isInRoom: boolean;
}

const IS_COARSE = matchMedia('(pointer: coarse)').matches;

export const OwnMenu = (props: OwnMenuProps) => {
  const ownId = () => props.player.details?.id ?? 0;
  const invitationCount = followSource(props.groups.groups, (groups) => groups.invitationCount);
  const unreadForumCount = followSource(props.groups.forums.forums, (forums) => forums.unreadCount);
  const selectSelf = (): void => props.selection.selectPlayer(ownId());
  return (
    <MeMenu
      player={props.player}
      count={<CountBadge count={invitationCount() + unreadForumCount()} label="group invitations and unread forums" />}
      onOpen={() => {
        if (props.isInRoom && !IS_COARSE) selectSelf();
      }}
    >
      {(menuId) => (
        <>
          <IconChoice menuId={menuId} icon="profile" title="My Profile" onPress={() => props.profile.open(ownId())} />
          <IconChoice menuId={menuId} icon="groups" title="Groups" onPress={() => props.onToggle('groups')}>
            <CountBadge count={invitationCount()} label="group invitations" />
          </IconChoice>
          <IconChoice menuId={menuId} icon="own-rooms" title="My Rooms" onPress={props.navigation.browseOwnRooms} />
          <IconChoice menuId={menuId} icon="figure" title="Clothes" onPress={() => props.onToggle('figure')} />
          <IconChoice menuId={menuId} icon="forums" title="Forums" onPress={props.groups.forums.commands.browse}>
            <CountBadge count={unreadForumCount()} label="unread forums" />
          </IconChoice>
          <Show when={props.isInRoom && IS_COARSE}>
            <IconChoice menuId={menuId} icon="actions" title="Actions" onPress={selectSelf} />
          </Show>
        </>
      )}
    </MeMenu>
  );
};
