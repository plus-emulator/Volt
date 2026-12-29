import { Show } from 'solid-js';
import { followSource } from '../follow-source.ts';
import { RoomTools } from '../room-tools/room-tools.tsx';
import type { WiredMenuControls } from '../wired-menu-controls.ts';
import { PanelButton } from './panel-button.tsx';
import type { PanelToggles } from './panel-names.ts';

interface RoomPanelButtonsProps {
  readonly toggles: PanelToggles;
  readonly wiredMenu: WiredMenuControls;
}

export const RoomPanelButtons = (props: RoomPanelButtonsProps) => {
  const canReadWired = followSource(props.wiredMenu.wired, (wired) => wired.canRead);
  return (
    <RoomTools isRoomOpen={props.toggles.openPanels.has('room')} onToggleRoom={() => props.toggles.onToggle('room')}>
      <Show when={canReadWired()}>
        <PanelButton name="wired" title="Wired" toggles={props.toggles} />
      </Show>
    </RoomTools>
  );
};
