import type { Friend } from '@volt/world';
import { createSignal, For, onCleanup, Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { followUnreadCounts } from '../follow-unread-counts.ts';
import type { FriendsControls } from '../friends-controls.ts';
import { isUprightPhone } from '../is-phone.ts';
import { PlayerFace } from '../player-face/player-face.tsx';
import { ScrollRow } from '../scroll-row/scroll-row.tsx';
import styles from './conversation-faces.module.css';

interface ConversationFacesProps {
  readonly controls: FriendsControls;
  readonly friend: Friend;
  readonly friendIds: readonly number[];
  readonly friendsById: ReadonlyMap<number, Friend>;
}

interface ShiftButtonProps {
  readonly look: 'earlier' | 'later';
  readonly label: string;
  readonly onPress: () => void;
}

const FACE_WIDTH = 35;
const FEWEST_SHOWN_FACES = 7;

const ShiftButton = (props: ShiftButtonProps) => (
  <button
    class={[styles['shift'], styles[props.look]]}
    type="button"
    aria-label={props.label}
    onClick={() => props.onPress()}
  >
    <ArtIcon name={`conversation-${props.look}`} title={props.look === 'earlier' ? '‹' : '›'} />
  </button>
);

export const ConversationFaces = (props: ConversationFacesProps) => {
  const countUnread = followUnreadCounts(props.controls.conversations);
  const [shift, setShift] = createSignal(0);
  const [capacity, setCapacity] = createSignal(FEWEST_SHOWN_FACES);
  const observer = new ResizeObserver(([measured]) => {
    if (measured) setCapacity(Math.max(FEWEST_SHOWN_FACES, Math.floor(measured.contentRect.width / FACE_WIDTH)));
  });
  onCleanup(() => observer.disconnect());
  const friends = () => props.friendIds.flatMap((friendId) => props.friendsById.get(friendId) ?? []);
  const hiddenCount = () => (isUprightPhone() ? 0 : Math.max(0, friends().length - capacity()));
  const firstShown = () => Math.min(shift(), hiddenCount());
  const shownFriends = () => (isUprightPhone() ? friends() : friends().slice(firstShown(), firstShown() + capacity()));
  return (
    <div ref={(faces) => observer.observe(faces)} class={styles['faces']}>
      <Show when={firstShown() > 0}>
        <ShiftButton look="earlier" label="Earlier chats" onPress={() => setShift(firstShown() - 1)} />
      </Show>
      <ScrollRow>
        <For each={shownFriends()} keyed={({ id }) => id}>
          {(friend) => (
            <button
              class={styles['choice']}
              type="button"
              title={friend().name}
              aria-label={`Chat with ${friend().name}`}
              aria-pressed={friend().id === props.friend.id ? 'true' : 'false'}
              onClick={() => props.controls.conversationWindow.open(friend().id)}
            >
              <span class={styles['face']}>
                <PlayerFace figure={friend().figure} />
              </span>
              <Show when={countUnread(friend().id) > 0}>
                <ArtIcon name="conversation-unread" title={`${countUnread(friend().id)} unread messages`} />
              </Show>
            </button>
          )}
        </For>
      </ScrollRow>
      <Show when={firstShown() < hiddenCount()}>
        <ShiftButton look="later" label="Later chats" onPress={() => setShift(firstShown() + 1)} />
      </Show>
    </div>
  );
};
