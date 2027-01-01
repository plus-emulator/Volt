import type { WiredSubject } from '@volt/world';
import type { HotelControls } from '../hotel-controls.ts';
import type { OpenWiredWindows } from './wired-windows.tsx';

export interface WiredPageProps {
  readonly controls: HotelControls;
  readonly subject: WiredSubject;
  readonly wantedVariable: string | undefined;
  readonly onInspect: (subject: WiredSubject) => void;
  readonly onOpenWindow: (opened: OpenWiredWindows) => void;
}
