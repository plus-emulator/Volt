import type { FoundingOptions, Player, Purse } from '@volt/world';
import type { GroupControls } from '../group-controls.ts';

export interface FoundingPanelProps {
  readonly options: FoundingOptions;
  readonly controls: GroupControls;
  readonly player: Player;
  readonly purse: Purse;
}
