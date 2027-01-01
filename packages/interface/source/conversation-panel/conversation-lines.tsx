import type { ConversationLine, Friend } from '@volt/world';
import { createMemo, onSettled, Show } from 'solid-js';
import { followSource } from '../follow-source.ts';
import type { HotelControls } from '../hotel-controls.ts';
import scrollStyles from '../thin-scrollbar/thin-scrollbar.module.css';
import { VirtualList } from '../virtual-list/virtual-list.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import { ConversationBubble, type Speaker } from './conversation-bubble.tsx';
import styles from './conversation-lines.module.css';
import { AdviceBox } from './advice-box.tsx';

interface ConversationLinesProps {
  readonly controls: Pick<HotelControls, 'friends' | 'player' | 'profile'>;
  readonly friend: Friend;
}

const LIKELY_LINE_HEIGHT = 40;
const LONGEST_PAUSE = 600_000;

let firstFriendId: number | undefined;

const isContinuing = (line: ConversationLine | undefined, earlier: ConversationLine | undefined): boolean =>
  line?.kind === 'message' &&
  earlier?.kind === 'message' &&
  line.isOwn === earlier.isOwn &&
  line.sentAt - earlier.sentAt < LONGEST_PAUSE;

interface AdviceProps {
  readonly isFirstConversation: boolean;
  readonly isFriendOnline: boolean;
  readonly onShown: () => void;
}

const Advice = (props: AdviceProps) => {
  const readText = useWindowTexts();
  onSettled(() => props.onShown());
  return (
    <div class={styles['advice']}>
      <Show when={props.isFirstConversation}>
        <AdviceBox>{readText('messenger.moderationinfo')}</AdviceBox>
      </Show>
      <Show when={!props.isFriendOnline}>
        <AdviceBox>{readText('messenger.notification.persisted_messages')}</AdviceBox>
      </Show>
    </div>
  );
};

export const ConversationLines = (props: ConversationLinesProps) => {
  const { commands, conversations } = props.controls.friends;
  const lines = followSource(conversations, (source) => source.find(props.friend.id).lines);
  firstFriendId ??= conversations.friendIds[0];
  const player = followSource(props.controls.player, ({ details }) => details);
  const speakers = createMemo(
    (): Readonly<Record<'own' | 'friend', Speaker>> => ({
      own: { name: player()?.name ?? '', figure: player()?.figure ?? '' },
      friend: {
        name: props.friend.name,
        figure: props.friend.figure,
        openProfile: () => props.controls.profile.commands.open(props.friend.id),
      },
    }),
  );
  return (
    <div class={[styles['viewport'], scrollStyles['thin']]}>
      <VirtualList
        count={lines().length + 1}
        isFollowingEnd
        likelyRowHeight={LIKELY_LINE_HEIGHT}
        isLastRowOwn={lines().at(-1)?.isOwn === true}
        keyOf={(position) => (position === 0 ? Advice : lines()[position - 1])}
      >
        {(position) => (
          <Show
            when={lines()[position - 1]}
            keyed
            fallback={
              <Advice
                isFirstConversation={props.friend.id === firstFriendId}
                isFriendOnline={props.friend.isOnline}
                onShown={() => commands.requestPastMessages(props.friend.id)}
              />
            }
          >
            {(line) => (
              <ConversationBubble
                line={line}
                speaker={line.isOwn ? speakers().own : speakers().friend}
                isContinued={isContinuing(line, lines()[position - 2])}
                hasContinuation={isContinuing(lines()[position], line)}
              />
            )}
          </Show>
        )}
      </VirtualList>
    </div>
  );
};
