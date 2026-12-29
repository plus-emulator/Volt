import type { Player, Room, RoomVisit } from '@volt/world';
import type { Contributions } from '../contributions.ts';
import type { FriendsControls } from '../friends-controls.ts';
import type { GroupControls } from '../group-controls.ts';
import type { NavigatorControls } from '../navigator-controls.ts';
import type { ProgressControls } from '../progress-controls.ts';
import type { StaffControls } from '../staff-controls.ts';
import { Toolbar } from '../toolbar/toolbar.tsx';
import { ContributedButtons } from './contributed-buttons.tsx';
import { PanelButtons, type PanelName } from './panel-buttons.tsx';
import { RoomButtons } from './room-buttons.tsx';
import { StaffButton } from './staff-button.tsx';

interface HotelToolbarProps {
  readonly contributions: Contributions;
  readonly friends: FriendsControls;
  readonly groups: GroupControls;
  readonly progress: ProgressControls;
  readonly navigation: NavigatorControls;
  readonly player: Player;
  readonly room: Room;
  readonly staff: StaffControls;
  readonly visit: RoomVisit;
  readonly openPanels: ReadonlySet<PanelName>;
  readonly onToggle: (name: PanelName) => void;
}

export const HotelToolbar = (props: HotelToolbarProps) => (
  <Toolbar>
    <PanelButtons {...props} />
    <ContributedButtons buttons={props.contributions.toolbarButtons} />
    <StaffButton player={props.player} staff={props.staff} />
    <RoomButtons {...props} />
  </Toolbar>
);
