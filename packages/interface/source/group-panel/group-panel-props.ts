import type { Friends, GroupDetails, Player } from '@volt/world';
import type { GroupControls } from '../group-controls.ts';

export interface GroupPanelProps {
  readonly details: GroupDetails;
  readonly controls: GroupControls;
  readonly player: Player;
  readonly friends: Friends;
  readonly onEnterRoom: (roomId: number) => void;
  readonly onOpenProfile: (accountId: number) => void;
}
