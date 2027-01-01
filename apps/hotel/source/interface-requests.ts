import {
  createGroupWindows,
  createRoomBrowsing,
  createStaffWindows,
  type GroupControls,
  type PanelName,
  type PanelRequest,
  type RoomBrowsing,
  type StaffControls,
} from '@volt/interface';
import type { HotelSession } from '@volt/session';
import type { Groups, StaffDesk } from '@volt/world';
import { type Accessor, createSignal } from 'solid-js';

interface RequestSources {
  readonly groups: Groups;
  readonly session: HotelSession;
  readonly staffDesk: StaffDesk;
}

export interface InterfaceRequests {
  readonly browsing: RoomBrowsing;
  readonly groupWindows: GroupControls['windows'];
  readonly openPanel: (name: PanelName, section?: string) => void;
  readonly panelRequest: Accessor<PanelRequest | undefined>;
  readonly staff: Pick<StaffControls, 'commands' | 'loadCommands' | 'windows'>;
}

export const createInterfaceRequests = ({ groups, session, staffDesk }: RequestSources): InterfaceRequests => {
  const [panelRequest, setPanelRequest] = createSignal<PanelRequest>();
  const openPanel: InterfaceRequests['openPanel'] = (name, section) => setPanelRequest({ name, section });
  const windows = createStaffWindows();
  staffDesk.subscribe((change) => {
    if (change === 'opened') windows.open({ kind: 'start' });
    for (const shown of windows.shown()) {
      if (shown.kind === 'report' && !staffDesk.reportsById.has(shown.id)) windows.closeWindow('report', shown.id);
    }
  });
  return {
    browsing: createRoomBrowsing(() => openPanel('navigator')),
    groupWindows: createGroupWindows(groups),
    openPanel,
    panelRequest,
    staff: { commands: session.panelCommands.staff, loadCommands: session.loadPanelCommands, windows },
  };
};
