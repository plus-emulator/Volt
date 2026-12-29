import type { Player } from '@volt/world';
import { Show } from 'solid-js';
import type { GroupControls } from '../group-controls.ts';
import { GroupsCount } from '../groups-count/groups-count.tsx';
import { IconChoice } from '../icon-choice/icon-choice.tsx';
import { MeMenu } from '../me-menu/me-menu.tsx';
import type { ProfileControls } from '../profile-controls.ts';
import type { RoomSelection } from '../room-selection.ts';
import type { RoomView } from '../room-view.ts';
import type { PanelToggles } from './panel-names.ts';

interface OwnMenuProps extends PanelToggles {
  readonly groups: GroupControls;
  readonly player: Player;
  readonly profile: ProfileControls;
  readonly view: RoomView;
  readonly selection: RoomSelection;
  readonly isInRoom: boolean;
}

export const OwnMenu = (props: OwnMenuProps) => {
  const ownId = () => props.player.details?.id ?? 0;
  return (
    <MeMenu
      player={props.player}
      count={<GroupsCount controls={props.groups} />}
      loadPortrait={props.view.loadPortrait}
    >
      {(menuId) => (
        <>
          <IconChoice menuId={menuId} icon="profile" title="Profile" onPress={() => props.profile.open(ownId())} />
          <IconChoice menuId={menuId} icon="figure" title="Clothes" onPress={() => props.onToggle('figure')} />
          <IconChoice menuId={menuId} icon="groups" title="Groups" onPress={() => props.onToggle('groups')}>
            <GroupsCount controls={props.groups} />
          </IconChoice>
          <Show when={props.isInRoom}>
            <IconChoice
              menuId={menuId}
              icon="actions"
              title="Actions"
              onPress={() => props.selection.selectPlayer(ownId())}
            />
          </Show>
        </>
      )}
    </MeMenu>
  );
};
