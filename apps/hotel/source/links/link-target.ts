import type { Contributions, PanelName, StaffControls } from '@volt/interface';
import type { HotelSession, HotelWorld } from '@volt/session';

export interface LinkSources extends HotelWorld {
  readonly contributions: Contributions;
  readonly session: HotelSession;
  readonly openPanel: (name: PanelName, section?: string) => void;
  readonly staff: Pick<StaffControls, 'commands' | 'windows'>;
}

export type LinkTarget = () => void;

export type LinkReader = (path: readonly string[]) => LinkTarget | undefined;

export type LinkReaders = Readonly<Record<string, LinkReader>>;
