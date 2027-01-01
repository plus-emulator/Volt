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
import { MenuEntry } from './menu-entry.tsx';
import type { PanelToggles } from './panel-names.ts';

interface OwnMenuProps extends PanelToggles {
  readonly groups: GroupControls;
  readonly loadPanelCommands: () => void;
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
        props.loadPanelCommands();
        if (props.isInRoom && !IS_COARSE) selectSelf();
      }}
    >
      <MenuEntry icon="talents" titleKey="widget.memenu.talents" onPress={() => props.onToggle('talents')} />
      <MenuEntry icon="profile" titleKey="widget.memenu.profile" onPress={() => props.profile.open(ownId())} />
      <MenuEntry icon="groups" titleKey="widget.memenu.groups" onPress={() => props.onToggle('groups')}>
        <CountBadge count={invitationCount()} label="group invitations" />
      </MenuEntry>
      <MenuEntry
        icon="own-rooms"
        titleKey="widget.memenu.myrooms"
        onPress={() => props.navigation.browsing.browse('', 'myworld_view')}
      />
      <MenuEntry icon="figure" titleKey="widget.memenu.editavatar" onPress={() => props.onToggle('figure')} />
      <MenuEntry icon="forums" titleKey="widget.memenu.forums" onPress={props.groups.forums.forumWindow.browse}>
        <CountBadge count={unreadForumCount()} label="unread forums" />
      </MenuEntry>
      <Show when={props.isInRoom && IS_COARSE}>
        <IconChoice icon={<ArtIcon name="actions" title="" />} title="Actions" onPress={selectSelf} />
      </Show>
      {props.children}
    </MeMenu>
  );
};
