import type { Player, RoomVisit } from '@volt/world';
import { OpenArrivalCard } from '../arrival-card/open-arrival-card.tsx';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import type { Contributions } from '../contributions.ts';
import type { NavigatorControls } from '../navigator-controls.ts';
import type { PreferenceControls } from '../preference-controls.ts';
import type { SafetyControls } from '../safety-controls.ts';
import type { RoomReputationControls } from '../room-reputation-controls.ts';
import { PraiseTool } from '../room-tools/praise-tool.tsx';
import { RoomTool } from '../room-tools/room-tool.tsx';
import { RoomTools } from '../room-tools/room-tools.tsx';
import { TrailRow } from '../room-tools/trail-row.tsx';
import { ZoomRow } from '../room-tools/zoom-row.tsx';
import type { RoomView } from '../room-view.ts';
import { useWindowTexts } from '../window-texts.tsx';
import { ContributedButtons } from './contributed-buttons.tsx';
import { OpenPastChat } from './open-past-chat.tsx';
import type { PanelName, PanelToggles } from './panel-names.ts';

interface RoomPanelButtonsProps extends PanelToggles {
  readonly contributions: Contributions;
  readonly navigation: NavigatorControls;
  readonly player: Player;
  readonly preferences: PreferenceControls;
  readonly reputation: RoomReputationControls;
  readonly safety: SafetyControls;
  readonly view: RoomView;
  readonly visit: RoomVisit;
}

export const RoomPanelButtons = (props: RoomPanelButtonsProps) => {
  const readText = useWindowTexts();
  const PanelTool = (tool: { readonly icon: string; readonly name: PanelName; readonly title: string }) => (
    <RoomTool
      icon={<ArtIcon name={tool.icon} title="" />}
      title={tool.title}
      isPressed={props.openPanels.has(tool.name)}
      onPress={() => props.onToggle(tool.name)}
    />
  );
  return (
    <>
      <OpenPastChat
        controls={props.safety}
        player={props.player}
        isOpen={props.openPanels.has('past-chat')}
        onClose={() => props.onToggle('past-chat')}
      />
      <RoomTools
        controls={props.preferences}
        beside={<OpenArrivalCard navigation={props.navigation} visit={props.visit} />}
      >
        <ZoomRow zoom={props.view.zoom} />
        <PanelTool icon="room" name="room" title="Settings" />
        <PanelTool icon="past-chat" name="past-chat" title="Chat history" />
        <PraiseTool controls={props.reputation} />
        <PanelTool icon="room-link" name="share-room" title={readText('navigator.embed.caption')} />
        <ContributedButtons button={RoomTool} buttons={props.contributions.roomTools} />
        <TrailRow navigation={props.navigation} roomId={props.visit.roomId} />
      </RoomTools>
    </>
  );
};
