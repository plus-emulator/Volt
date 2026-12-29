import { canManageRoom, type NewThingKind, type Player, type Room, type RoomVisit } from '@volt/world';
import { Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import type { CatalogueControls } from '../catalogue-controls.ts';
import type { Contributions } from '../contributions.ts';
import { followSource } from '../follow-source.ts';
import { FriendBar } from '../friend-bar/friend-bar.tsx';
import { FriendRequestCount } from '../friend-request-count/friend-request-count.tsx';
import type { FriendsControls } from '../friends-controls.ts';
import type { GroupControls } from '../group-controls.ts';
import type { NavigatorControls } from '../navigator-controls.ts';
import { NewThingsCount } from '../new-things-count/new-things-count.tsx';
import type { NewThingsControls } from '../new-things-controls.ts';
import type { PreferenceControls } from '../preference-controls.ts';
import type { ProfileControls } from '../profile-controls.ts';
import type { ProgressControls } from '../progress-controls.ts';
import { ProgressCount } from '../progress-count/progress-count.tsx';
import type { RoomReputationControls } from '../room-reputation-controls.ts';
import type { RoomSelection } from '../room-selection.ts';
import type { RoomView } from '../room-view.ts';
import type { StaffControls } from '../staff-controls.ts';
import { Toolbar } from '../toolbar/toolbar.tsx';
import { ToolbarButton } from '../toolbar-button/toolbar-button.tsx';
import type { WiredMenuControls } from '../wired-menu-controls.ts';
import { ContributedButtons } from './contributed-buttons.tsx';
import { TargetedOfferButton } from './open-targeted-offer.tsx';
import { OwnMenu } from './own-menu.tsx';
import { PanelButton } from './panel-button.tsx';
import type { PanelToggles } from './panel-names.ts';
import { RoomPanelButtons } from './room-panel-buttons.tsx';
import { StaffButton } from './staff-button.tsx';

interface HotelToolbarProps extends PanelToggles {
  readonly contributions: Contributions;
  readonly friends: FriendsControls;
  readonly groups: GroupControls;
  readonly navigation: NavigatorControls;
  readonly newThings: NewThingsControls;
  readonly player: Player;
  readonly preferences: PreferenceControls;
  readonly profile: ProfileControls;
  readonly progress: ProgressControls;
  readonly reputation: RoomReputationControls;
  readonly room: Room;
  readonly selection: RoomSelection;
  readonly shop: CatalogueControls;
  readonly staff: StaffControls;
  readonly view: RoomView;
  readonly visit: RoomVisit;
  readonly wiredMenu: WiredMenuControls;
  readonly onFindFriends: () => void;
}

const INVENTORY_KINDS: readonly NewThingKind[] = ['furniture', 'pet', 'bot', 'badge'];

export const HotelToolbar = (props: HotelToolbarProps) => {
  const hasWarehouse = followSource(props.room, canManageRoom);
  const isInRoom = () => props.visit.phase === 'inside';
  return (
    <>
      <Show when={isInRoom()}>
        <RoomPanelButtons {...props} />
      </Show>
      <Toolbar
        end={
          <FriendBar
            {...props}
            controls={props.friends}
            phase={props.visit.phase}
            loadPortrait={props.view.loadPortrait}
            onOpenProfile={props.profile.open}
          >
            <PanelButton name="friends" title="Friends" toggles={props}>
              <FriendRequestCount controls={props.friends} />
            </PanelButton>
          </FriendBar>
        }
      >
        <Show when={props.visit.phase !== 'outside'}>
          <ToolbarButton
            icon={<ArtIcon name="hotel-view" title="Leave the room" />}
            title="Leave the room"
            onPress={props.navigation.leaveRoom}
          />
        </Show>
        <PanelButton name="navigator" title="Rooms" toggles={props} />
        <PanelButton name="progress" title="Progress" toggles={props}>
          <ProgressCount progress={props.progress.progress} />
        </PanelButton>
        <PanelButton name="catalogue" title="Shop" toggles={props} />
        <PanelButton name="snowstorm" title="SnowStorm" toggles={props} />
        <Show when={isInRoom() && hasWarehouse()}>
          <PanelButton name="warehouse" title="Warehouse" toggles={props} />
        </Show>
        <PanelButton name="inventory" title="Inventory" toggles={props}>
          <NewThingsCount newThings={props.newThings.newThings} kinds={INVENTORY_KINDS} />
        </PanelButton>
        <OwnMenu {...props} isInRoom={isInRoom()} />
        <Show when={isInRoom()}>
          <PanelButton name="camera" title="Camera" toggles={props} />
        </Show>
        <TargetedOfferButton controls={props.shop.targeted} />
        <ContributedButtons button={ToolbarButton} buttons={props.contributions.toolbarButtons} />
        <StaffButton player={props.player} staff={props.staff} />
      </Toolbar>
    </>
  );
};
