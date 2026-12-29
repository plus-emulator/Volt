import type { Friend } from '@volt/world';
import { createSignal } from 'solid-js';
import { followSource } from '../follow-source.ts';
import type { FriendsControls } from '../friends-controls.ts';
import { PushButton } from '../push-button/push-button.tsx';
import type { RoomView } from '../room-view.ts';
import { TextField } from '../text-field/text-field.tsx';
import { ConversationLines } from './conversation-lines.tsx';
import styles from './conversation-view.module.css';
import form from './entry-form.module.css';
import { FriendActions } from './friend-actions.tsx';
import { PlayerSummary } from './player-summary.tsx';

interface ConversationViewProps {
  readonly controls: FriendsControls;
  readonly friend: Friend;
  readonly loadPortrait: RoomView['loadPortrait'];
  readonly onOpenProfile: (accountId: number) => void;
}

const LONGEST_MESSAGE = 255;

export const ConversationView = (props: ConversationViewProps) => {
  const [text, setText] = createSignal('');
  const conversation = followSource(props.controls.conversations, (source) => source.find(props.friend.id));
  const send = (): void => {
    const message = text().trim();
    if (message !== '') props.controls.sendMessage(props.friend.id, message);
    setText('');
  };

  return (
    <>
      <header class={styles['header']}>
        <PushButton onPress={() => props.controls.conversations.close()}>Back</PushButton>
        <PlayerSummary
          name={props.friend.name}
          figure={props.friend.figure}
          note={props.friend.isOnline ? props.friend.motto : 'Offline. Reads your messages later.'}
          isOnline={props.friend.isOnline}
          loadPortrait={props.loadPortrait}
        />
      </header>
      <FriendActions friend={props.friend} controls={props.controls} onOpenProfile={props.onOpenProfile} />
      <ConversationLines
        lines={conversation().lines}
        onReachStart={() => props.controls.requestPastMessages(props.friend.id)}
      />
      <div class={form['form']}>
        <TextField
          type="text"
          label={`Message ${props.friend.name}`}
          text={text()}
          longestText={LONGEST_MESSAGE}
          onInput={setText}
          onEnter={send}
        />
        <PushButton isDisabled={text().trim() === ''} onPress={send}>
          Send
        </PushButton>
      </div>
    </>
  );
};
