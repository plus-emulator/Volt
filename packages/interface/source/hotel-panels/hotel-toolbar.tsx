import type { Room, RoomVisit } from '@volt/world';
import type { Contributions } from '../contributions.ts';
import type { FriendsControls } from '../friends-controls.ts';
import type { GroupControls } from '../group-controls.ts';
import type { NavigatorControls } from '../navigator-controls.ts';
import { Toolbar } from '../toolbar/toolbar.tsx';
import { ContributedButtons } from './contributed-buttons.tsx';
import { SettingsButton } from './open-settings.tsx';
import { PanelButtons, type PanelName } from './panel-buttons.tsx';
import { RoomButtons } from './room-buttons.tsx';

interface HotelToolbarProps {
  readonly contributions: Contributions;
  readonly friends: FriendsControls;
  readonly groups: GroupControls;
  readonly navigation: NavigatorControls;
  readonly room: Room;
  readonly visit: RoomVisit;
  readonly openPanels: ReadonlySet<PanelName>;
  readonly onToggle: (name: PanelName) => void;
}

export const HotelToolbar = (props: HotelToolbarProps) => (
  <Toolbar>
    <PanelButtons {...props} />
    <ContributedButtons buttons={props.contributions.toolbarButtons} />
    <SettingsButton settings={props.contributions.settings} openPanels={props.openPanels} onToggle={props.onToggle} />
    <RoomButtons {...props} />
  </Toolbar>
);
