import type { Friends, GroupDetails, Player } from '@volt/world';
import type { GroupControls } from '../group-controls.ts';
import type { RoomView } from '../room-view.ts';

export interface GroupPanelProps {
  readonly details: GroupDetails;
  readonly controls: GroupControls;
  readonly player: Player;
  readonly friends: Friends;
  readonly loadPortrait: RoomView['loadPortrait'];
  readonly onEnterRoom: (roomId: number) => void;
  readonly onOpenProfile: (accountId: number) => void;
}
