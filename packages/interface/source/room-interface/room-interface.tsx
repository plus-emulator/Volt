import { Show } from 'solid-js';
import type { AnnouncementControls } from '../announcement-controls.ts';
import { AvatarNames } from '../avatar-names/avatar-names.tsx';
import { OpenAvatarParts } from '../avatar-parts/open-avatar-parts.tsx';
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
import { OpenChests } from './open-chests.tsx';
import { OpenDoorbell } from './open-doorbell.tsx';
import { OpenFriendRequests } from './open-friend-requests.tsx';
import { OpenWiredRoom } from '../wired-room/open-wired-room.tsx';
import { OpenHighScores } from './open-high-scores.tsx';
import { OpenRewards } from './open-rewards.tsx';
import { createRewardWindows } from '../reward-panel/create-reward-windows.ts';
import { OpenPolls } from './open-polls.tsx';
import { OpenVideoScreen } from './open-video-screen.tsx';
import { OpenWired } from './open-wired.tsx';
import { OpenContent } from './open-content.tsx';
import { SelectionCards } from './selection-cards.tsx';

interface RoomInterfaceProps extends RoomControls {
  readonly announcements: AnnouncementControls;
  readonly canBuild: boolean;
  readonly clickAvatar: (roomIndex: number) => void;
  readonly navigation: NavigatorControls;
  readonly preferences: PreferenceControls;
}

const NO_PLACE = {};

export const RoomInterface = (props: RoomInterfaceProps) => {
  const cinematicRules = followSource(props.wiredRoom.snapshot.cinematic, ({ rules }) => rules);
  const hasHiddenBubbles = followSource(props.preferences.preferences, (source) => source.hasHiddenBubbles);
  const rewards = createRewardWindows(props.room);
  announceRoomNews({
    announcements: props.announcements.announcements,
    room: props.room,
    chests: props.wiredChests.chests,
    openReward: rewards.open,
  });
  return (
    <>
      <PlacedParts parts={props.contributions.parts.room} place={NO_PLACE} />
      <ChatLog
        clickAvatar={props.clickAvatar}
        isHidden={cinematicRules()?.hasRoomChat === false || hasHiddenBubbles()}
        room={props.room}
        preferences={props.preferences.preferences}
        view={props.view}
      />
      <OpenWiredRoom {...props} />
      <AvatarNames {...props} />
      <OpenAvatarParts parts={props.contributions.avatarParts} followFigure={props.view.followFigure} />
      <OpenDoorbell room={props.room} onAnswer={props.navigation.answerDoorbell} />
      <Show when={cinematicRules()?.canChat !== false}>
        <ChatBar
          avatar={props.avatar}
          contributions={props.contributions}
          room={props.room}
          field={props.chatField}
          selection={props.selection}
          readCommand={props.readChatCommand}
          openHelp={props.openChatHelp}
          bubblePicker={<OpenBubblePicker controls={props.preferences} />}
        >
          <OpenHabbiconPicker look="note" controls={props.habbicons} onChoose={props.habbicons.commands.use} />
        </ChatBar>
      </Show>
      <OpenPolls {...props} />
      <OpenFriendRequests friends={props.friends} profile={props.profile} room={props.room} view={props.view} />
      <OpenVideoScreen controls={props.contents} room={props.room} view={props.view} />
      <SelectionCards {...props} />
      <OpenContent controls={props} canBuild={props.canBuild} onEnterRoom={props.navigation.enterRoom} />
      <OpenWired controls={props} />
      <OpenChests controls={props.wiredChests} />
      <OpenRewards windows={rewards} controls={props.wiredChests} />
      <OpenHighScores room={props.room} view={props.view} />
    </>
  );
};
