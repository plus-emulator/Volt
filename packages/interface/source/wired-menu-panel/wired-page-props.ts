import type { WiredSubject } from '@volt/world';
import type { WiredMenuControls } from '../wired-menu-controls.ts';

export interface WiredPageProps {
  readonly controls: WiredMenuControls;
  readonly subject: WiredSubject;
  readonly onInspect: (subject: WiredSubject) => void;
}
