import type { Friend } from '@volt/world';
import { Show } from 'solid-js';
import { followSource } from '../follow-source.ts';
import type { HotelControls } from '../hotel-controls.ts';
import { isUprightPhone } from '../is-phone.ts';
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
  readonly controls: Pick<
    HotelControls,
    'contributions' | 'friends' | 'habbicons' | 'newThings' | 'openPanel' | 'player' | 'profile'
  >;
  readonly friend: Friend;
  readonly friendsById: ReadonlyMap<number, Friend>;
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
  const friendIds = followSource(props.controls.friends.conversations, (source) => source.friendIds);
  const readText = useWindowTexts();
  return (
    <Panel
      title={readText('messenger.window.title', { OPEN_CHAT_COUNT: friendIds().length })}
      frame="illumina-conversations"
      rules={CONVERSATION_RULES}
      phoneForm={isUprightPhone() ? 'screen' : undefined}
      onClose={props.controls.friends.conversationWindow.close}
    >
      <div class={styles['conversation']}>
        <ConversationFaces
          controls={props.controls.friends}
          friend={props.friend}
          friendIds={friendIds()}
          friendsById={props.friendsById}
        />
        <h3 class={styles['partner']}>{readText('messenger.window.separator', { FRIEND_NAME: props.friend.name })}</h3>
        <ConversationButtons controls={props.controls} friend={props.friend} onReport={props.onReport} />
        <Show when={props.friend.id} keyed>
          <ConversationClock value={now}>
            <ConversationLines controls={props.controls} friend={props.friend} />
          </ConversationClock>
          <MessageForm controls={props.controls} friend={props.friend} />
        </Show>
      </div>
    </Panel>
  );
};
