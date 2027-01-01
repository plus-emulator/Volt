import { PlayerPanels } from './player-panels.tsx';
import { RoomPanels, type RoomPanelsProps } from './room-panels.tsx';

export const NamedPanels = (props: RoomPanelsProps) => (
  <>
    <PlayerPanels controls={props.controls} openPanels={props.openPanels} onToggle={props.onToggle} />
    <RoomPanels {...props} />
  </>
);
