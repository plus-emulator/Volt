import type { Friend } from '@volt/world';
import type { Contributions } from '../contributions.ts';
import { followSource } from '../follow-source.ts';
import type { FriendsControls } from '../friends-controls.ts';
import type { HabbiconControls } from '../habbicon-controls.ts';
import { PushButton } from '../push-button/push-button.tsx';
import type { RoomView } from '../room-view.ts';
import { ConversationLines } from './conversation-lines.tsx';
import styles from './conversation-view.module.css';
import { FriendActions } from './friend-actions.tsx';
import { MessageForm } from './message-form.tsx';
import { PlayerSummary } from './player-summary.tsx';

interface ConversationViewProps {
  readonly controls: FriendsControls;
  readonly contributions: Contributions;
  readonly habbicons: HabbiconControls;
  readonly friend: Friend;
  readonly loadPortrait: RoomView['loadPortrait'];
  readonly onOpenProfile: (accountId: number) => void;
  readonly onReport: (friend: Friend) => void;
}

export const ConversationView = (props: ConversationViewProps) => {
  const conversation = followSource(props.controls.conversations, (source) => source.find(props.friend.id));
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
      <FriendActions
        friend={props.friend}
        controls={props.controls}
        buttons={props.contributions.buttons.friend}
        onOpenProfile={props.onOpenProfile}
        onReport={props.onReport}
      />
      <ConversationLines
        lines={conversation().lines}
        loadHabbicon={props.habbicons.loadImage}
        onReachStart={() => props.controls.requestPastMessages(props.friend.id)}
      />
      <MessageForm {...props} />
    </>
  );
};
