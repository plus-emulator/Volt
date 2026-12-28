import type { Room, Speech } from '@volt/world';
import { createSignal, For, onCleanup } from 'solid-js';
import styles from './chat-log.module.css';

const LONGEST_LOG = 40;

interface ChatBubble extends Speech {
  readonly speakerPosition: number;
}

interface ChatLogProps {
  readonly room: Room;
  readonly findSpeakerPosition: (roomIndex: number) => number;
}

export const ChatLog = (props: ChatLogProps) => {
  const [bubbles, setBubbles] = createSignal<readonly ChatBubble[]>([]);

  const stopFollowing = props.room.subscribe((change) => {
    if (change.kind !== 'speech') return;
    const { speech } = change;
    const speakerPosition = props.findSpeakerPosition(speech.speaker.roomIndex);
    setBubbles((shownBubbles) => [...shownBubbles.slice(1 - LONGEST_LOG), { ...speech, speakerPosition }]);
  });
  onCleanup(stopFollowing);

  const forget = (expired: ChatBubble): void => {
    setBubbles((shownBubbles) => shownBubbles.filter((bubble) => bubble !== expired));
  };

  return (
    <div class={styles['log']} role="log" aria-label="Chat">
      <For each={bubbles()}>
        {(bubble) => (
          <p
            class={[styles['bubble'], styles[bubble.volume]]}
            style={{ '--speaker-position': `${bubble.speakerPosition}px` }}
            onAnimationEnd={() => forget(bubble)}
          >
            <b>{bubble.speaker.name}:</b> {bubble.text}
          </p>
        )}
      </For>
    </div>
  );
};
