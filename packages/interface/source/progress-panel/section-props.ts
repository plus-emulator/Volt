import type { ProgressControls } from '../progress-controls.ts';

export interface SectionProps {
  readonly controls: ProgressControls;
  readonly onOpenProfile: (accountId: number) => void;
}
