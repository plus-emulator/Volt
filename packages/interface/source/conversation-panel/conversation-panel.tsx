import type { Friend, Player } from '@volt/world';
import { Show } from 'solid-js';
import type { Contributions } from '../contributions.ts';
import { followSource } from '../follow-source.ts';
import type { FriendsControls } from '../friends-controls.ts';
import type { HabbiconControls } from '../habbicon-controls.ts';
import { isPhone } from '../is-phone.ts';
import { loadPanelArt } from '../panel-art.ts';
import { Panel } from '../panel/panel.tsx';
import type { WindowRules } from '../panel/window-rules.ts';
import { useWindowTexts } from '../window-texts.tsx';
import { ConversationButtons } from './conversation-buttons.tsx';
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
  place: [120, 120],
  resize: { width: [282], height: [275] },
};

export const ConversationPanel = (props: ConversationPanelProps) => {
  loadPanelArt('people', 'etched-field', 'etched-buttons');
  const now = createConversationClock();
  const { conversations } = props.controls;
  const friendIds = followSource(conversations, (source) => source.friendIds);
  const readText = useWindowTexts();
  return (
    <Panel
      title={readText('messenger.window.title', { OPEN_CHAT_COUNT: friendIds().length })}
      frame="illumina-conversations"
      rules={CONVERSATION_RULES}
      phoneForm={isPhone() ? 'screen' : undefined}
      onClose={() => conversations.close()}
    >
      <div class={styles['conversation']}>
        <ConversationFaces {...props} friendIds={friendIds()} />
        <h3 class={styles['partner']}>{readText('messenger.window.separator', { FRIEND_NAME: props.friend.name })}</h3>
        <ConversationButtons {...props} />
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
