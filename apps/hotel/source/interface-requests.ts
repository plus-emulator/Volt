import { createStaffWindows, type PanelName, type PanelRequest, type StaffControls } from '@volt/interface';
import { type Accessor, createSignal } from 'solid-js';

export interface InterfaceRequests {
  readonly openPanel: (name: PanelName, section?: string) => void;
  readonly panelRequest: Accessor<PanelRequest | undefined>;
  readonly staff: Pick<StaffControls, 'commands' | 'windows'>;
}

export const createInterfaceRequests = (staffRequests: StaffControls['commands']): InterfaceRequests => {
  const [panelRequest, setPanelRequest] = createSignal<PanelRequest>();
  return {
    openPanel: (name, section) => setPanelRequest({ name, section }),
    panelRequest,
    staff: { commands: staffRequests, windows: createStaffWindows() },
  };
};
