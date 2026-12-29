import { Show } from 'solid-js';
import type { Contributions } from '../contributions.ts';
import { followSource } from '../follow-source.ts';
import type { NavigatorControls } from '../navigator-controls.ts';
import { RoomTools } from '../room-tools/room-tools.tsx';
import { TrailButtons } from '../room-tools/trail-buttons.tsx';
import { ZoomButtons } from '../room-tools/zoom-buttons.tsx';
import type { RoomView } from '../room-view.ts';
import type { WiredMenuControls } from '../wired-menu-controls.ts';
import { ContributedButtons } from './contributed-buttons.tsx';
import { PanelButton } from './panel-button.tsx';
import type { PanelToggles } from './panel-names.ts';

interface RoomPanelButtonsProps extends PanelToggles {
  readonly contributions: Contributions;
  readonly navigation: NavigatorControls;
  readonly view: RoomView;
  readonly wiredMenu: WiredMenuControls;
}

export const RoomPanelButtons = (props: RoomPanelButtonsProps) => {
  const canReadWired = followSource(props.wiredMenu.wired, (wired) => wired.canRead);
  return (
    <RoomTools isRoomOpen={props.openPanels.has('room')} onToggleRoom={() => props.onToggle('room')}>
      <ZoomButtons zoom={props.view.zoom} />
      <Show when={canReadWired()}>
        <PanelButton name="wired" title="Wired" toggles={props} />
      </Show>
      <ContributedButtons buttons={props.contributions.roomTools} />
      <TrailButtons navigation={props.navigation} />
    </RoomTools>
  );
};
