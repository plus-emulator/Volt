import type { Room } from '@volt/world';
import { render } from '@solidjs/web';
import { type Accessor, createSignal, onCleanup, Show } from 'solid-js';
import { ChatBar, type ChatCommands } from '../chat-bar/chat-bar.tsx';
import { ChatLog } from '../chat-log/chat-log.tsx';
import { LoadingScreen } from '../loading-screen/loading-screen.tsx';

export type ConnectionStatus = 'connecting' | 'signedIn' | 'refused' | 'closed';

export interface HotelControls {
  readonly room: Room;
  readonly connection: Accessor<ConnectionStatus>;
  readonly chat: ChatCommands;
  readonly findSpeakerPosition: (roomIndex: number) => number;
}

const LOADING_MESSAGES: Readonly<Record<ConnectionStatus, string>> = {
  connecting: 'Loading the hotel…',
  signedIn: 'Entering the room…',
  refused: 'Your login has expired. Open the hotel from the website again.',
  closed: 'The connection to the hotel was lost. Open the hotel from the website again.',
};

const HotelInterface = (props: HotelControls) => {
  const [isInRoom, setIsInRoom] = createSignal(false);
  const stopFollowing = props.room.subscribe(({ kind }) => {
    if (kind === 'entered') setIsInRoom(true);
    if (kind === 'cleared') setIsInRoom(false);
  });
  onCleanup(stopFollowing);
  return (
    <Show
      when={isInRoom() && props.connection() === 'signedIn'}
      fallback={<LoadingScreen message={LOADING_MESSAGES[props.connection()]} />}
    >
      <ChatLog room={props.room} findSpeakerPosition={props.findSpeakerPosition} />
      <ChatBar commands={props.chat} />
    </Show>
  );
};

export const showHotelInterface = (container: Element, controls: HotelControls): void => {
  render(() => <HotelInterface {...controls} />, container);
};
