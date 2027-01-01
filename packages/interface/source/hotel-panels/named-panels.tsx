import { PlayerPanels, type PlayerPanelsProps } from './player-panels.tsx';
import { RoomPanels, type RoomPanelsProps } from './room-panels.tsx';

export interface NamedPanelsProps extends PlayerPanelsProps, RoomPanelsProps {}

export const NamedPanels = (props: NamedPanelsProps) => (
  <>
    <PlayerPanels {...props} />
    <RoomPanels {...props} />
  </>
);
