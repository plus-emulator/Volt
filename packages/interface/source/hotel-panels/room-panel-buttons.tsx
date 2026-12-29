import type { RoomVisit } from '@volt/world';
import { Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import type { Contributions } from '../contributions.ts';
import { followSource } from '../follow-source.ts';
import type { NavigatorControls } from '../navigator-controls.ts';
import type { PreferenceControls } from '../preference-controls.ts';
import type { RoomReputationControls } from '../room-reputation-controls.ts';
import { PraiseTool } from '../room-tools/praise-tool.tsx';
import { RoomLinkTool } from '../room-tools/room-link-tool.tsx';
import { RoomTool } from '../room-tools/room-tool.tsx';
import { RoomTools } from '../room-tools/room-tools.tsx';
import { TrailRow } from '../room-tools/trail-row.tsx';
import { ZoomRow } from '../room-tools/zoom-row.tsx';
import type { RoomView } from '../room-view.ts';
import type { WiredMenuControls } from '../wired-menu-controls.ts';
import { ContributedButtons } from './contributed-buttons.tsx';
import type { PanelName, PanelToggles } from './panel-names.ts';

interface RoomPanelButtonsProps extends PanelToggles {
  readonly contributions: Contributions;
  readonly navigation: NavigatorControls;
  readonly preferences: PreferenceControls;
  readonly reputation: RoomReputationControls;
  readonly view: RoomView;
  readonly visit: RoomVisit;
  readonly wiredMenu: WiredMenuControls;
}

export const RoomPanelButtons = (props: RoomPanelButtonsProps) => {
  const canReadWired = followSource(props.wiredMenu.wired, (wired) => wired.canRead);
  const PanelTool = (tool: { readonly icon: string; readonly name: PanelName; readonly title: string }) => (
    <RoomTool
      icon={<ArtIcon name={tool.icon} title="" />}
      title={tool.title}
      isPressed={props.openPanels.has(tool.name)}
      onPress={() => props.onToggle(tool.name)}
    />
  );
  return (
    <RoomTools controls={props.preferences}>
      <ZoomRow zoom={props.view.zoom} />
      <PanelTool icon="room" name="room" title="Settings" />
      <PanelTool icon="past-chat" name="past-chat" title="Chat history" />
      <PraiseTool controls={props.reputation} />
      <RoomLinkTool roomId={props.visit.roomId} />
      <Show when={canReadWired()}>
        <PanelTool icon="wired" name="wired" title="Wired" />
      </Show>
      <ContributedButtons button={RoomTool} buttons={props.contributions.roomTools} />
      <TrailRow navigation={props.navigation} roomId={props.visit.roomId} />
    </RoomTools>
  );
};
