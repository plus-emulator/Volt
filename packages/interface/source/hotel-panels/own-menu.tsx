import type { Player } from '@volt/world';
import { type Element as SolidElement, Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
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
  readonly movedCount?: number;
  readonly children?: SolidElement;
}

const IS_COARSE = matchMedia('(pointer: coarse)').matches;

export const OwnMenu = (props: OwnMenuProps) => {
  const ownId = () => props.player.details?.id ?? 0;
  const invitationCount = followSource(props.groups.groups, (groups) => groups.invitationCount);
  const unreadForumCount = followSource(props.groups.forums.forums, (forums) => forums.unreadCount);
  const countLabel = () => (props.movedCount === undefined ? 'group invitations and unread forums' : 'new things');
  const selectSelf = (): void => props.selection.selectPlayer(ownId());
  return (
    <MeMenu
      player={props.player}
      count={
        <CountBadge count={invitationCount() + unreadForumCount() + (props.movedCount ?? 0)} label={countLabel()} />
      }
      onOpen={() => {
        if (props.isInRoom && !IS_COARSE) selectSelf();
      }}
    >
      <IconChoice
        icon={<ArtIcon name="talents" title="" />}
        title="Talents"
        onPress={() => props.onToggle('progress-window', 'talents')}
      />
      <IconChoice
        icon={<ArtIcon name="profile" title="" />}
        title="My Profile"
        onPress={() => props.profile.open(ownId())}
      />
      <IconChoice icon={<ArtIcon name="groups" title="" />} title="Groups" onPress={() => props.onToggle('groups')}>
        <CountBadge count={invitationCount()} label="group invitations" />
      </IconChoice>
      <IconChoice
        icon={<ArtIcon name="own-rooms" title="" />}
        title="My Rooms"
        onPress={props.navigation.browseOwnRooms}
      />
      <IconChoice icon={<ArtIcon name="figure" title="" />} title="Clothes" onPress={() => props.onToggle('figure')} />
      <IconChoice
        icon={<ArtIcon name="forums" title="" />}
        title="Forums"
        onPress={props.groups.forums.commands.browse}
      >
        <CountBadge count={unreadForumCount()} label="unread forums" />
      </IconChoice>
      <Show when={props.isInRoom && IS_COARSE}>
        <IconChoice icon={<ArtIcon name="actions" title="" />} title="Actions" onPress={selectSelf} />
      </Show>
      {props.children}
    </MeMenu>
  );
};
