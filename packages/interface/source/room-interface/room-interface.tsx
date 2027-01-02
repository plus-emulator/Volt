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
import { PlacedParts } from '../placed-parts/placed-parts.tsx';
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

const NO_PLACE = {};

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

export const RoomInterface = (props: RoomInterfaceProps) => {
  const cinematicRules = followSource(props.controls.wiredRoom.snapshot.cinematic, ({ rules }) => rules);
  return (
    <>
      <PlacedParts parts={props.controls.contributions.parts.room} place={NO_PLACE} />
      <ChatLinks value={props.controls.links}>
        <ChatLog
          clickAvatar={props.controls.clickAvatar}
          isHidden={cinematicRules()?.hasRoomChat === false || props.controls.preferences.hasHiddenBubbles()}
          room={props.controls.room}
          preferences={props.controls.preferences.preferences}
          view={props.controls.view}
        />
      </ChatLinks>
      <OpenWiredRoom controls={props.controls} />
      <AvatarNames controls={props.controls} />
      <OpenAvatarParts
        parts={props.controls.contributions.avatarParts}
        followFigure={props.controls.view.followFigure}
      />
      <OpenDoorbell room={props.controls.room} onAnswer={props.controls.moderation.answerDoorbell} />
      <Show when={cinematicRules()?.canChat !== false}>
        <RoomChatBar controls={props.controls} />
      </Show>
      <OpenPolls controls={props.controls} />
      <OpenFriendRequests controls={props.controls} />
      <SelectionCards controls={props.controls} />
      <OpenContent controls={props.controls} canBuild={props.canBuild} />
      <OpenWired controls={props.controls} />
      <OpenChests controls={props.controls} />
      <OpenRewards controls={props.controls} />
      <OpenHighScores controls={props.controls} />
      <OpenResolutions controls={props.controls} />
    </>
  );
};
