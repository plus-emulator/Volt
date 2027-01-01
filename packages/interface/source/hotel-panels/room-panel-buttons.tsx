import type { Player, Room, RoomVisit } from '@volt/world';
import { ArrivalCard } from '../arrival-card/arrival-card.tsx';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import type { Contributions } from '../contributions.ts';
import type { ModerationControls } from '../moderation-controls.ts';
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
import { useFirstRoomTexts } from '../first-room-texts.ts';
import { ContributedButtons } from './contributed-buttons.tsx';
import { OpenPastChat } from './open-past-chat.tsx';
import type { PanelName, PanelToggles } from './panel-names.ts';

interface RoomPanelButtonsProps extends PanelToggles {
  readonly clickAvatar: (roomIndex: number) => void;
  readonly contributions: Contributions;
  readonly moderation: ModerationControls;
  readonly navigation: NavigatorControls;
  readonly player: Player;
  readonly preferences: PreferenceControls;
  readonly reputation: RoomReputationControls;
  readonly room: Room;
  readonly safety: SafetyControls;
  readonly view: RoomView;
  readonly visit: RoomVisit;
}

export const RoomPanelButtons = (props: RoomPanelButtonsProps) => {
  const readText = useFirstRoomTexts();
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
      <OpenPastChat {...props} />
      <RoomTools
        controls={props.preferences}
        beside={<ArrivalCard navigation={props.navigation} visit={props.visit} />}
      >
        <ZoomRow zoom={props.view.zoom} />
        <PanelTool icon="room" name="room" title={readText('room.settings.button.text')} />
        <PanelTool icon="past-chat" name="past-chat" title={readText('room.chathistory.button.text')} />
        <PraiseTool roomId={props.visit.roomId} controls={props.reputation} />
        <PanelTool icon="room-link" name="share-room" title={readText('navigator.embed.caption')} />
        <ContributedButtons button={RoomTool} buttons={props.contributions.roomTools} />
        <TrailRow navigation={props.navigation} />
      </RoomTools>
    </>
  );
};
