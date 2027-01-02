import type { RoomVisit } from '@volt/world';
import { ArrivalCard } from '../arrival-card/arrival-card.tsx';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import type { HotelControls } from '../hotel-controls.ts';
import { PraiseTool } from '../room-tools/praise-tool.tsx';
import { RoomTool } from '../room-tools/room-tool.tsx';
import { RoomTools } from '../room-tools/room-tools.tsx';
import { TrailRow } from '../room-tools/trail-row.tsx';
import { ZoomRow } from '../room-tools/zoom-row.tsx';
import { useFirstRoomTexts } from '../first-room-texts.ts';
import { ContributedButtons } from './contributed-buttons.tsx';
import { OpenPastChat } from './open-past-chat.tsx';
import type { PanelName, PanelToggles } from '../panel-names.ts';

interface RoomPanelButtonsProps extends PanelToggles {
  readonly controls: Pick<
    HotelControls,
    | 'clickAvatar'
    | 'contributions'
    | 'moderation'
    | 'navigator'
    | 'player'
    | 'preferences'
    | 'reputation'
    | 'room'
    | 'safety'
    | 'view'
  >;
  readonly visit: RoomVisit;
}

export const RoomPanelButtons = (props: RoomPanelButtonsProps) => {
  const readText = useFirstRoomTexts();
  const PanelTool = (tool: { readonly icon: string; readonly name: PanelName; readonly title: string }) => (
    <RoomTool
      icon={<ArtIcon name={tool.icon} title="" />}
      landmark={tool.name}
      title={tool.title}
      isPressed={props.openPanels.has(tool.name)}
      onPress={() => props.onToggle(tool.name)}
    />
  );
  return (
    <>
      <OpenPastChat controls={props.controls} openPanels={props.openPanels} onToggle={props.onToggle} />
      <RoomTools
        controls={props.controls.preferences}
        beside={<ArrivalCard controls={props.controls.navigator} visit={props.visit} />}
      >
        <ZoomRow zoom={props.controls.view.zoom} />
        <PanelTool icon="room" name="room" title={readText('room.settings.button.text')} />
        <PanelTool icon="past-chat" name="past-chat" title={readText('room.chathistory.button.text')} />
        <PraiseTool roomId={props.visit.roomId} controls={props.controls.reputation} />
        <PanelTool icon="room-link" name="share-room" title={readText('navigator.embed.caption')} />
        <ContributedButtons button={RoomTool} buttons={props.controls.contributions.roomTools} />
        <TrailRow controls={props.controls.navigator} />
      </RoomTools>
    </>
  );
};
