import { canUseWarehouse, type Player, type Room, type RoomVisit } from '@volt/world';
import { Show } from 'solid-js';
import type { CatalogueControls } from '../catalogue-controls.ts';
import type { Contributions } from '../contributions.ts';
import { followSource } from '../follow-source.ts';
import { FriendsCount } from '../friends-count/friends-count.tsx';
import type { FriendsControls } from '../friends-controls.ts';
import type { GroupControls } from '../group-controls.ts';
import type { NavigatorControls } from '../navigator-controls.ts';
import type { ProfileControls } from '../profile-controls.ts';
import type { ProgressControls } from '../progress-controls.ts';
import { ProgressCount } from '../progress-count/progress-count.tsx';
import { RoomTools } from '../room-tools/room-tools.tsx';
import type { RoomView } from '../room-view.ts';
import type { StaffControls } from '../staff-controls.ts';
import { Toolbar } from '../toolbar/toolbar.tsx';
import { ToolbarButton } from '../toolbar-button/toolbar-button.tsx';
import { ContributedButtons } from './contributed-buttons.tsx';
import { TargetedOfferButton } from './open-targeted-offer.tsx';
import { OwnMenu } from './own-menu.tsx';
import { PanelButton } from './panel-button.tsx';
import type { PanelToggles } from './panel-names.ts';
import { StaffButton } from './staff-button.tsx';

interface HotelToolbarProps extends PanelToggles {
  readonly contributions: Contributions;
  readonly friends: FriendsControls;
  readonly groups: GroupControls;
  readonly navigation: NavigatorControls;
  readonly player: Player;
  readonly profile: ProfileControls;
  readonly progress: ProgressControls;
  readonly room: Room;
  readonly shop: CatalogueControls;
  readonly staff: StaffControls;
  readonly view: RoomView;
  readonly visit: RoomVisit;
}

export const HotelToolbar = (props: HotelToolbarProps) => {
  const hasWarehouse = followSource(props.room, canUseWarehouse);
  const isInRoom = () => props.visit.phase === 'inside';
  return (
    <>
      <Show when={isInRoom()}>
        <RoomTools isRoomOpen={props.openPanels.has('room')} onToggleRoom={() => props.onToggle('room')} />
      </Show>
      <Toolbar
        end={
          <>
            <TargetedOfferButton controls={props.shop.targeted} />
            <ContributedButtons buttons={props.contributions.toolbarButtons} />
            <StaffButton player={props.player} staff={props.staff} />
            <PanelButton name="friends" title="Friends" toggles={props}>
              <FriendsCount controls={props.friends} />
            </PanelButton>
          </>
        }
      >
        <Show when={props.visit.phase !== 'outside'}>
          <ToolbarButton icon="hotel-view" title="Leave the room" onPress={props.navigation.leaveRoom} />
        </Show>
        <PanelButton name="navigator" title="Rooms" toggles={props} />
        <PanelButton name="progress" title="Progress" toggles={props}>
          <ProgressCount progress={props.progress.progress} />
        </PanelButton>
        <PanelButton name="catalogue" title="Shop" toggles={props} />
        <Show when={isInRoom() && hasWarehouse()}>
          <PanelButton name="warehouse" title="Warehouse" toggles={props} />
        </Show>
        <PanelButton name="inventory" title="Inventory" toggles={props} />
        <OwnMenu {...props} isInRoom={isInRoom()} />
        <Show when={isInRoom()}>
          <PanelButton name="camera" title="Camera" toggles={props} />
        </Show>
      </Toolbar>
    </>
  );
};
