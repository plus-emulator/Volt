import { createSignal } from 'solid-js';
import { ChatBar, type ChatDraft } from '../chat-bar/chat-bar.tsx';
import { ChatLog } from '../chat-log/chat-log.tsx';
import { DoorbellCard } from '../doorbell-card/doorbell-card.tsx';
import type { NavigatorControls } from '../navigator-controls.ts';
import type { RoomControls } from '../room-controls.ts';
import { RoomNotices } from '../room-notices/room-notices.tsx';
import { OpenTrade } from './open-trade.tsx';
import { ShownContent } from './shown-content.tsx';
import { SelectionCards } from './selection-cards.tsx';

interface RoomInterfaceProps extends RoomControls {
  readonly canBuild: boolean;
  readonly navigation: NavigatorControls;
}

export const RoomInterface = (props: RoomInterfaceProps) => {
  const [chatDraft, setChatDraft] = createSignal<ChatDraft>();
  return (
    <>
      <ChatLog room={props.room} view={props.view} />
      <DoorbellCard room={props.room} onAnswer={props.navigation.answerDoorbell} />
      <RoomNotices room={props.room} trade={props.trade.trade} />
      <ChatBar avatar={props.avatar} draft={chatDraft()} />
      <SelectionCards {...props} onWhisper={(playerName) => setChatDraft({ text: `:whisper ${playerName} ` })} />
      <OpenTrade {...props} />
      <ShownContent {...props} />
    </>
  );
};
