import { Show } from 'solid-js';
import type { AnnouncementControls } from '../announcement-controls.ts';
import { AvatarNames } from '../avatar-names/avatar-names.tsx';
import { AvatarParts } from '../avatar-parts/avatar-parts.tsx';
import { OpenBubblePicker } from '../bubble-picker/open-bubble-picker.tsx';
import { ChatBar } from '../chat-bar/chat-bar.tsx';
import { ChatLog } from '../chat-log/chat-log.tsx';
import { OpenHabbiconPicker } from '../habbicon-picker/open-habbicon-picker.tsx';
import type { NavigatorControls } from '../navigator-controls.ts';
import { followSource } from '../follow-source.ts';
import { PlacedParts } from '../placed-parts/placed-parts.tsx';
import type { PreferenceControls } from '../preference-controls.ts';
import type { RoomControls } from '../room-controls.ts';
import { announceRoomNews } from '../room-notices/announce-room-news.ts';
import { OpenChest } from './open-chest.tsx';
import { OpenContract } from './open-contract.tsx';
import { OpenDoorbell } from './open-doorbell.tsx';
import { OpenWiredRoom } from '../wired-room/open-wired-room.tsx';
import { OpenHighScores } from './open-high-scores.tsx';
import { OpenPolls } from './open-polls.tsx';
import { OpenTrade } from './open-trade.tsx';
import { OpenVideoScreen } from './open-video-screen.tsx';
import { OpenWired } from './open-wired.tsx';
import { OpenWiredTrade } from './open-wired-trade.tsx';
import { ShownContent } from './shown-content.tsx';
import { SelectionCards } from './selection-cards.tsx';

interface RoomInterfaceProps extends RoomControls {
  readonly announcements: AnnouncementControls;
  readonly canBuild: boolean;
  readonly navigation: NavigatorControls;
  readonly preferences: PreferenceControls;
}

const NO_PLACE = {};

export const RoomInterface = (props: RoomInterfaceProps) => {
  const cinematicRules = followSource(props.wiredRoom.state.cinematic, ({ rules }) => rules);
  const hasHiddenBubbles = followSource(props.preferences.preferences, (source) => source.hasHiddenBubbles);
  announceRoomNews({
    announcements: props.announcements.announcements,
    room: props.room,
    trade: props.trade.trade,
    wiredChests: props.wiredChests,
  });
  return (
    <>
      <PlacedParts parts={props.contributions.parts.room} place={NO_PLACE} />
      <ChatLog
        isHidden={cinematicRules()?.hasRoomChat === false || hasHiddenBubbles()}
        room={props.room}
        preferences={props.preferences.preferences}
        view={props.view}
      />
      <OpenWiredRoom {...props} />
      <AvatarNames {...props} />
      <AvatarParts parts={props.contributions.avatarParts} followAvatar={props.view.followAvatar} />
      <OpenDoorbell room={props.room} onAnswer={props.navigation.answerDoorbell} />
      <Show when={cinematicRules()?.canChat !== false}>
        <ChatBar
          avatar={props.avatar}
          contributions={props.contributions}
          room={props.room}
          field={props.chatField}
          selection={props.selection}
          readCommand={props.readChatCommand}
          bubblePicker={<OpenBubblePicker controls={props.preferences} />}
        >
          <OpenHabbiconPicker look="note" controls={props.habbicons} onChoose={props.habbicons.commands.use} />
        </ChatBar>
      </Show>
      <OpenPolls {...props} />
      <OpenVideoScreen controls={props.contents} room={props.room} view={props.view} />
      <SelectionCards {...props} />
      <OpenTrade {...props} />
      <ShownContent controls={props} canBuild={props.canBuild} />
      <OpenWired controls={props.wired} picking={props.picking} />
      <OpenChest controls={props.wiredChests} />
      <OpenWiredTrade controls={props.wiredChests} />
      <OpenContract controls={props.wiredChests} />
      <OpenHighScores room={props.room} view={props.view} />
    </>
  );
};
