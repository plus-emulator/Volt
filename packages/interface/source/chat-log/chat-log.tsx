import type { Room } from '@volt/world';
import { createSignal, For, onCleanup } from 'solid-js';
import { ChatBubble } from '../chat-bubble/chat-bubble.tsx';
import type { RoomView } from '../room-view.ts';
import { BubbleFlow } from './bubble-flow.ts';
import styles from './chat-log.module.css';

interface ChatLogProps {
  readonly room: Room;
  readonly view: RoomView;
}

export const ChatLog = (props: ChatLogProps) => {
  const [log, setLog] = createSignal<HTMLElement>();
  const flow = new BubbleFlow(() => log()?.clientHeight ?? 0);
  const stopFollowing = props.room.subscribe((change) => {
    if (change.kind !== 'speech') return;
    const { speech } = change;
    flow.add(speech, props.view.locateSpeaker(speech.speaker.roomIndex));
  });
  onCleanup(() => {
    stopFollowing();
    flow.stop();
  });

  return (
    <div
      ref={setLog}
      class={styles['log']}
      role="log"
      aria-label="Chat"
      style={{ translate: `${props.view.cameraShift().x}px` }}
    >
      <For each={flow.speeches()}>
        {(speech) => (
          <ChatBubble
            speech={speech}
            box={flow.findBox(speech)}
            hasPointer={flow.isLatestOfSpeaker(speech)}
            loadPortrait={props.view.loadPortrait}
            onMeasure={(size) => flow.resize(speech, size)}
          />
        )}
      </For>
    </div>
  );
};
