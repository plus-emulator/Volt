import type { Player, Room, RoomVisit } from '@volt/world';
import { Show } from 'solid-js';
import type { CatalogueControls } from '../catalogue-controls.ts';
import type { Contributions } from '../contributions.ts';
import type { FriendsControls } from '../friends-controls.ts';
import type { GroupControls } from '../group-controls.ts';
import { IS_PHONE } from '../is-phone.ts';
import type { ModerationControls } from '../moderation-controls.ts';
import type { NavigatorControls } from '../navigator-controls.ts';
import type { NewThingsControls } from '../new-things-controls.ts';
import type { PreferenceControls } from '../preference-controls.ts';
import type { ProfileControls } from '../profile-controls.ts';
import type { ProgressControls } from '../progress-controls.ts';
import type { RoomReputationControls } from '../room-reputation-controls.ts';
import type { RoomSelection } from '../room-selection.ts';
import type { RoomView } from '../room-view.ts';
import type { SafetyControls } from '../safety-controls.ts';
import type { StaffControls } from '../staff-controls.ts';
import { PressedFilter } from '../toolbar/pressed-filter.tsx';
import { Toolbar } from '../toolbar/toolbar.tsx';
import { ToolbarButton } from '../toolbar-button/toolbar-button.tsx';
import type { WiredMenuControls } from '../wired-menu-controls.ts';
import { AllowedCamera } from './allowed-camera.tsx';
import { ContributedButtons } from './contributed-buttons.tsx';
import { InventoryButton } from './inventory-button.tsx';
import { OwnMenu } from './own-menu.tsx';
import { PanelButton } from './panel-button.tsx';
import type { ToolbarToggles } from './panel-names.ts';
import { PhoneToolbar } from './phone-toolbar.tsx';
import { RoomPanelButtons } from './room-panel-buttons.tsx';
import { StaffButton } from './staff-button.tsx';
import { ToolbarFriends } from './toolbar-friends.tsx';
import { TravelButtons } from './travel-buttons.tsx';
import { WiredButton } from './wired-button.tsx';

export interface HotelToolbarProps extends ToolbarToggles {
  readonly clickAvatar: (roomIndex: number) => void;
  readonly contributions: Contributions;
  readonly friends: FriendsControls;
  readonly groups: GroupControls;
  readonly isShopWaiting: boolean;
  readonly loadPanelCommands: () => void;
  readonly moderation: ModerationControls;
  readonly navigation: NavigatorControls;
  readonly newThings: NewThingsControls;
  readonly player: Player;
  readonly preferences: PreferenceControls;
  readonly profile: ProfileControls;
  readonly progress: ProgressControls;
  readonly reputation: RoomReputationControls;
  readonly room: Room;
  readonly safety: SafetyControls;
  readonly selection: RoomSelection;
  readonly shop: CatalogueControls;
  readonly staff: StaffControls;
  readonly view: RoomView;
  readonly visit: RoomVisit;
  readonly wiredMenu: WiredMenuControls;
  readonly onFindFriends: () => void;
}

const WideToolbar = (props: HotelToolbarProps) => {
  const isInRoom = () => props.visit.phase === 'inside';
  return (
    <Toolbar
      foldedStart={<TravelButtons {...props} />}
      foldedEnd={<StaffButton player={props.player} staff={props.staff} button={ToolbarButton} />}
      end={<ToolbarFriends {...props} />}
    >
      <PanelButton name="snowstorm" iconAt={[10, 3]} titleKey="toolbar.icon.label.games" toggles={props} />
      <PanelButton
        name="catalogue"
        iconAt={[4, 1]}
        titleKey="toolbar.icon.label.catalogue"
        isWaiting={props.isShopWaiting}
        toggles={props}
      />
      <PanelButton name="warehouse" iconAt={[6, 3]} titleKey="toolbar.icon.label.builder" toggles={props} />
      <InventoryButton {...props} />
      <OwnMenu {...props} isInRoom={isInRoom()} />
      <WiredButton {...props} button={ToolbarButton} />
      <AllowedCamera player={props.player} visit={props.visit}>
        <PanelButton name="camera" iconAt={[3, 0]} titleKey="camera.interface.title" toggles={props} />
      </AllowedCamera>
      <ContributedButtons button={ToolbarButton} buttons={props.contributions.toolbarButtons} />
    </Toolbar>
  );
};

export const HotelToolbar = (props: HotelToolbarProps) => (
  <>
    <PressedFilter />
    <Show when={props.visit.phase === 'inside'}>
      <RoomPanelButtons {...props} />
    </Show>
    <Show when={IS_PHONE} fallback={<WideToolbar {...props} />}>
      <PhoneToolbar {...props} />
    </Show>
  </>
);
