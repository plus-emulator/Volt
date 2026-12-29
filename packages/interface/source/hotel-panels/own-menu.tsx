import type { Player } from '@volt/world';
import { Show } from 'solid-js';
import type { GroupControls } from '../group-controls.ts';
import { GroupsCount } from '../groups-count/groups-count.tsx';
import { MeMenu } from '../me-menu/me-menu.tsx';
import { MeMenuChoice } from '../me-menu/me-menu-choice.tsx';
import type { ProfileControls } from '../profile-controls.ts';
import type { RoomView } from '../room-view.ts';
import type { PanelToggles } from './panel-names.ts';

interface OwnMenuProps extends PanelToggles {
  readonly groups: GroupControls;
  readonly player: Player;
  readonly profile: ProfileControls;
  readonly view: RoomView;
  readonly isInRoom: boolean;
}

export const OwnMenu = (props: OwnMenuProps) => (
  <MeMenu player={props.player} count={<GroupsCount controls={props.groups} />} loadPortrait={props.view.loadPortrait}>
    {(menuId) => (
      <>
        <MeMenuChoice
          menuId={menuId}
          icon="profile"
          title="Profile"
          onPress={() => props.profile.open(props.player.details?.id ?? 0)}
        />
        <MeMenuChoice menuId={menuId} icon="figure" title="Clothes" onPress={() => props.onToggle('figure')} />
        <MeMenuChoice menuId={menuId} icon="groups" title="Groups" onPress={() => props.onToggle('groups')}>
          <GroupsCount controls={props.groups} />
        </MeMenuChoice>
        <Show when={props.isInRoom}>
          <MeMenuChoice menuId={menuId} icon="actions" title="Actions" onPress={() => props.onToggle('actions')} />
        </Show>
      </>
    )}
  </MeMenu>
);
