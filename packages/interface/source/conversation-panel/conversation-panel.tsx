import type { Friend, Player } from '@volt/world';
import { Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import type { Contributions } from '../contributions.ts';
import { followSource } from '../follow-source.ts';
import type { FriendsControls } from '../friends-controls.ts';
import type { HabbiconControls } from '../habbicon-controls.ts';
import { isPhone } from '../is-phone.ts';
import { loadPanelArt } from '../panel-art.ts';
import { Panel } from '../panel/panel.tsx';
import type { WindowRules } from '../panel/window-rules.ts';
import { PushButton } from '../push-button/push-button.tsx';
import { TargetButtons } from '../target-buttons/target-buttons.tsx';
import { ConversationClock, createConversationClock } from './conversation-clock.ts';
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
  readonly onOpenProfile: (accountId: number) => void;
  readonly onReport: (friend: Friend) => void;
}

const CONVERSATION_RULES: WindowRules = {
  size: [282, 385],
  resize: { least: [282, 275], most: [Number.POSITIVE_INFINITY, Number.POSITIVE_INFINITY] },
};

export const ConversationPanel = (props: ConversationPanelProps) => {
  loadPanelArt('people');
  const now = createConversationClock();
  const { conversations, follow, leaveConversation } = props.controls;
  const friendIds = followSource(conversations, (source) => source.friendIds);
  return (
    <Panel
      title={`Your open chats (${friendIds().length})`}
      frame="illumina"
      rules={CONVERSATION_RULES}
      phoneForm={isPhone() ? 'screen' : undefined}
      onClose={() => conversations.close()}
    >
      <div class={styles['conversation']}>
        <div class={styles['faces']}>
          <ConversationFaces {...props} friendIds={friendIds()} />
        </div>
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
            ✖
          </PushButton>
        </div>
        <Show when={props.friend.id} keyed>
          <ConversationClock value={now}>
            <ConversationLines {...props} />
          </ConversationClock>
          <MessageForm {...props} />
        </Show>
      </div>
    </Panel>
  );
};
