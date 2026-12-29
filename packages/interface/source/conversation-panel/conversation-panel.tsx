import type { Friend, Player } from '@volt/world';
import { Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import type { Contributions } from '../contributions.ts';
import { followSource } from '../follow-source.ts';
import type { FriendsControls } from '../friends-controls.ts';
import type { HabbiconControls } from '../habbicon-controls.ts';
import { loadPanelArt } from '../panel-art.ts';
import { Panel } from '../panel/panel.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import type { RoomView } from '../room-view.ts';
import { TargetButtons } from '../target-buttons/target-buttons.tsx';
import { ConversationFaces } from './conversation-faces.tsx';
import { ConversationLines } from './conversation-lines.tsx';
import styles from './conversation-panel.module.css';
import { MessageForm } from './message-form.tsx';

interface ConversationPanelProps {
  readonly controls: FriendsControls;
  readonly contributions: Contributions;
  readonly habbicons: HabbiconControls;
  readonly friend: Friend;
  readonly friendsById: ReadonlyMap<number, Friend>;
  readonly player: Player;
  readonly loadPortrait: RoomView['loadPortrait'];
  readonly onOpenProfile: (accountId: number) => void;
  readonly onReport: (friend: Friend) => void;
}

export const ConversationPanel = (props: ConversationPanelProps) => {
  loadPanelArt('people');
  const { conversations, follow, leaveConversation } = props.controls;
  const friendIds = followSource(conversations, (source) => source.friendIds);
  return (
    <Panel title={`Your open chats (${friendIds().length})`} onClose={() => conversations.close()}>
      <div class={styles['conversation']}>
        <ConversationFaces {...props} friendIds={friendIds()} />
        <h3 class={styles['partner']}>
          You + {props.friend.name}
          {props.friend.isOnline ? '' : ' (Offline)'}
        </h3>
        <div class={styles['buttons']}>
          <Show when={props.friend.isOnline}>
            <PushButton label="Go to the room your friend is in" onPress={() => follow(props.friend.id)}>
              <ArtIcon name="small-follow" title="Follow" />
            </PushButton>
          </Show>
          <PushButton label={`Profile of ${props.friend.name}`} onPress={() => props.onOpenProfile(props.friend.id)}>
            <ArtIcon name="small-profile" title="Profile" />
          </PushButton>
          <PushButton label="Report this player to the hotel staff" onPress={() => props.onReport(props.friend)}>
            Report
          </PushButton>
          <TargetButtons buttons={props.contributions.buttons.friend} target={props.friend} />
          <PushButton label="Close this chat" onPress={() => leaveConversation(props.friend.id)}>
            ✕
          </PushButton>
        </div>
        <Show when={props.friend.id} keyed>
          <ConversationLines {...props} />
          <MessageForm {...props} />
        </Show>
      </div>
    </Panel>
  );
};
