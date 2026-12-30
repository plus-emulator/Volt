import type { FoundingOptions, Player, Purse } from '@volt/world';
import type { GroupControls } from '../group-controls.ts';
import type { LinkControls } from '../link-controls.ts';

export interface FoundingPanelProps {
  readonly options: FoundingOptions;
  readonly controls: GroupControls;
  readonly player: Player;
  readonly purse: Purse;
  readonly links: LinkControls;
}
