import type { Friend, Player } from '@volt/world';
import { createMemo, For } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { followSource } from '../follow-source.ts';
import type { FriendsControls } from '../friends-controls.ts';
import type { HabbiconControls } from '../habbicon-controls.ts';
import type { RoomView } from '../room-view.ts';
import { ConversationBubble } from './conversation-bubble.tsx';
import styles from './conversation-lines.module.css';

interface ConversationLinesProps {
  readonly controls: FriendsControls;
  readonly habbicons: HabbiconControls;
  readonly friend: Friend;
  readonly player: Player;
  readonly loadPortrait: RoomView['loadPortrait'];
}

const START_DISTANCE = 100;

export const ConversationLines = (props: ConversationLinesProps) => {
  const { conversations, requestPastMessages } = props.controls;
  const lines = followSource(conversations, (source) => source.find(props.friend.id).lines);
  const player = followSource(props.player, ({ details }) => details);
  const speakers = createMemo(() => ({
    own: { name: player()?.name ?? '', figure: player()?.figure ?? '' },
    friend: { name: props.friend.name, figure: props.friend.figure },
  }));
  return (
    <div
      class={styles['viewport']}
      onScroll={({ currentTarget: { clientHeight, scrollHeight, scrollTop } }) => {
        if (scrollHeight - clientHeight + scrollTop < START_DISTANCE) requestPastMessages(props.friend.id);
      }}
    >
      <p class={styles['advice']}>
        <ArtIcon name="conversation-caution" title="" />
        Sharing your password or personal details online is dangerous. We may monitor these conversations for your
        safety.
      </p>
      <ol class={styles['lines']}>
        <For each={lines()} fallback={<li>No messages yet.</li>}>
          {(line, position) => (
            <ConversationBubble
              line={line}
              speaker={line.isOwn ? speakers().own : speakers().friend}
              isContinued={lines()[position() - 1]?.isOwn === line.isOwn}
              loadHabbicon={props.habbicons.loadImage}
              loadPortrait={props.loadPortrait}
            />
          )}
        </For>
      </ol>
    </div>
  );
};
