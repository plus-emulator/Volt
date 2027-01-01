import type { LinkControls } from '../link-controls.ts';
import type { ProgressControls } from '../progress-controls.ts';

export interface ProgressPanelProps {
  readonly controls: ProgressControls;
  readonly links: LinkControls;
  readonly onOpenProfile: (accountId: number) => void;
  readonly section?: string | undefined;
  readonly onClose: () => void;
}
