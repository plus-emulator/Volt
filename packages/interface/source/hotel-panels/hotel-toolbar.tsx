import type { NewThingKind, Player, RoomVisit } from '@volt/world';
import { Show } from 'solid-js';
import type { CatalogueControls } from '../catalogue-controls.ts';
import type { Contributions } from '../contributions.ts';
import type { FriendsControls } from '../friends-controls.ts';
import type { GroupControls } from '../group-controls.ts';
import type { NavigatorControls } from '../navigator-controls.ts';
import { NewThingsCount } from '../new-things-count/new-things-count.tsx';
import type { NewThingsControls } from '../new-things-controls.ts';
import type { PreferenceControls } from '../preference-controls.ts';
import type { ProfileControls } from '../profile-controls.ts';
import type { ProgressControls } from '../progress-controls.ts';
import type { RoomReputationControls } from '../room-reputation-controls.ts';
import type { RoomSelection } from '../room-selection.ts';
import type { RoomView } from '../room-view.ts';
import type { StaffControls } from '../staff-controls.ts';
import { Toolbar } from '../toolbar/toolbar.tsx';
import { ToolbarButton } from '../toolbar-button/toolbar-button.tsx';
import type { WiredMenuControls } from '../wired-menu-controls.ts';
import { ContributedButtons } from './contributed-buttons.tsx';
import { OwnMenu } from './own-menu.tsx';
import { PanelButton } from './panel-button.tsx';
import type { PanelToggles } from './panel-names.ts';
import { RoomPanelButtons } from './room-panel-buttons.tsx';
import { StaffButton } from './staff-button.tsx';
import { ToolbarFriends } from './toolbar-friends.tsx';
import { TravelButtons } from './travel-buttons.tsx';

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
  const isInRoom = () => props.visit.phase === 'inside';
  return (
    <>
      <Show when={isInRoom()}>
        <RoomPanelButtons {...props} />
      </Show>
      <Toolbar
        foldedStart={<TravelButtons {...props} />}
        foldedEnd={<StaffButton player={props.player} staff={props.staff} />}
        end={<ToolbarFriends {...props} />}
      >
        <PanelButton name="catalogue" iconAt={[4, 1]} title="Shop" toggles={props} />
        <PanelButton name="warehouse" iconAt={[6, 3]} title="BC Warehouse" toggles={props} />
        <Show when={isInRoom()}>
          <PanelButton name="inventory" iconAt={[0, 0]} title="My stuff" toggles={props}>
            <NewThingsCount newThings={props.newThings.newThings} kinds={INVENTORY_KINDS} />
          </PanelButton>
        </Show>
        <OwnMenu {...props} isInRoom={isInRoom()} />
        <Show when={isInRoom()}>
          <PanelButton name="camera" iconAt={[3, 0]} title="Habbo Camera" toggles={props} />
        </Show>
        <PanelButton name="snowstorm" iconAt={[10, 3]} title="SnowStorm" toggles={props} />
        <ContributedButtons button={ToolbarButton} buttons={props.contributions.toolbarButtons} />
      </Toolbar>
    </>
  );
};
