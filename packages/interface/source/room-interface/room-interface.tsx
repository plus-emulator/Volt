import { createHelpOpener } from '../help-page-opener.ts';
import { Show } from 'solid-js';
import { AvatarNames } from '../avatar-names/avatar-names.tsx';
import { OpenAvatarParts } from '../avatar-parts/open-avatar-parts.tsx';
import { OpenBubblePicker } from '../bubble-picker/open-bubble-picker.tsx';
import { ChatBar } from '../chat-bar/chat-bar.tsx';
import { ChatLinks } from '../chat-bubble/chat-links.ts';
import { ChatLog } from '../chat-log/chat-log.tsx';
import { OpenHabbiconPicker } from '../habbicon-picker/open-habbicon-picker.tsx';
import { followSource } from '../follow-source.ts';
import { InterfacePart } from '../interface-part/interface-part.tsx';
import { NO_PLACE, PlacedParts } from '../placed-parts/placed-parts.tsx';
import type { HotelControls } from '../hotel-controls.ts';
import { OpenResolutions } from './open-resolutions.tsx';
import { OpenChests } from './open-chests.tsx';
import { OpenDoorbell } from './open-doorbell.tsx';
import { OpenFriendRequests } from './open-friend-requests.tsx';
import { OpenWiredRoom } from '../wired-room/open-wired-room.tsx';
import { OpenHighScores } from './open-high-scores.tsx';
import { OpenRewards } from './open-rewards.tsx';
import { OpenPolls } from './open-polls.tsx';
import { OpenWired } from './open-wired.tsx';
import { OpenContent } from './open-content.tsx';
import { SelectionCards } from './selection-cards.tsx';

interface RoomInterfaceProps {
  readonly controls: HotelControls;
  readonly canBuild: boolean;
}

const RoomChatBar = (props: { readonly controls: HotelControls }) => (
  <ChatBar
    avatar={props.controls.avatar}
    contributions={props.controls.contributions}
    room={props.controls.room}
    field={props.controls.chatField}
    selection={props.controls.selection}
    readCommand={props.controls.readChatCommand}
    openHelp={createHelpOpener(props.controls, 'chat/commands')}
    bubblePicker={<OpenBubblePicker controls={props.controls.preferences} />}
  >
    <OpenHabbiconPicker look="note" controls={props.controls} onChoose={props.controls.habbicons.commands.use} />
  </ChatBar>
);

const FurnitureWindows = (props: RoomInterfaceProps) => (
  <>
    <InterfacePart name="furniture-windows">
      <OpenContent controls={props.controls} canBuild={props.canBuild} />
    </InterfacePart>
    <InterfacePart name="wired-windows">
      <OpenWired controls={props.controls} />
    </InterfacePart>
    <InterfacePart name="chests">
      <OpenChests controls={props.controls} />
    </InterfacePart>
    <InterfacePart name="rewards">
      <OpenRewards controls={props.controls} />
    </InterfacePart>
    <InterfacePart name="high-scores">
      <OpenHighScores controls={props.controls} />
    </InterfacePart>
    <InterfacePart name="resolutions">
      <OpenResolutions controls={props.controls} />
    </InterfacePart>
  </>
);

export const RoomInterface = (props: RoomInterfaceProps) => {
  const cinematicRules = followSource(props.controls.wiredRoom.snapshot.cinematic, ({ rules }) => rules);
  return (
    <>
      <PlacedParts parts={props.controls.contributions.parts.room} place={NO_PLACE} />
      <ChatLinks value={props.controls.links}>
        <InterfacePart name="chat-log">
          <ChatLog
            clickAvatar={props.controls.clickAvatar}
            isHidden={cinematicRules()?.hasRoomChat === false || props.controls.preferences.hasHiddenBubbles()}
            room={props.controls.room}
            preferences={props.controls.preferences.preferences}
            rewordings={props.controls.contributions.chatRewordings}
            view={props.controls.view}
          />
        </InterfacePart>
      </ChatLinks>
      <OpenWiredRoom controls={props.controls} />
      <InterfacePart name="avatar-names">
        <AvatarNames controls={props.controls} />
      </InterfacePart>
      <OpenAvatarParts
        parts={props.controls.contributions.avatarParts}
        followFigure={props.controls.view.followFigure}
      />
      <InterfacePart name="doorbell">
        <OpenDoorbell room={props.controls.room} onAnswer={props.controls.moderation.answerDoorbell} />
      </InterfacePart>
      <Show when={cinematicRules()?.canChat !== false}>
        <InterfacePart name="chat-bar">
          <RoomChatBar controls={props.controls} />
        </InterfacePart>
      </Show>
      <InterfacePart name="polls">
        <OpenPolls controls={props.controls} />
      </InterfacePart>
      <InterfacePart name="friend-requests">
        <OpenFriendRequests controls={props.controls} />
      </InterfacePart>
      <InterfacePart name="selection-cards">
        <SelectionCards controls={props.controls} />
      </InterfacePart>
      <FurnitureWindows {...props} />
    </>
  );
};
