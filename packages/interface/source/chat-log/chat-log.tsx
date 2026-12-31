import type { Preferences, Speech } from '@volt/world';
import { createSignal, For, onCleanup } from 'solid-js';
import { ChatBubble } from '../chat-bubble/chat-bubble.tsx';
import { clickSpeaker, type SpeakerClicks } from '../click-speaker.ts';
import { followSource } from '../follow-source.ts';
import type { RoomView } from '../room-view.ts';
import { BubbleFlow } from './bubble-flow.ts';
import { describeChatDisplay } from './describe-chat-display.ts';
import styles from './chat-log.module.css';

interface ChatLogProps extends SpeakerClicks {
  readonly isHidden: boolean;
  readonly preferences: Preferences;
  readonly view: RoomView;
}

export const ChatLog = (props: ChatLogProps) => {
  const [log, setLog] = createSignal<HTMLElement>();
  const display = followSource(props.preferences, (source) => source.chatDisplay);
  const flow = new BubbleFlow({
    findVisibleSpan: () => {
      const start = -props.view.roomShift().x;
      return { start, end: start + (log()?.clientWidth ?? 0) };
    },
    findHighestRise: () => log()?.clientHeight ?? 0,
    readDisplay: () => props.preferences.chatDisplay,
  });
  const stopFollowing = props.room.subscribe((change) => {
    if (change.kind !== 'speech' || document.hidden) return;
    const { speech } = change;
    flow.add(speech, props.view.locateSpeaker(speech.speaker.roomIndex));
  });
  const followSpeaker = ({ speaker }: Speech, onMove: (center: number | undefined) => void): (() => void) =>
    props.view.followAvatar(speaker, (head) => onMove(head && props.view.locateSpeaker(speaker.roomIndex)));
  onCleanup(() => {
    stopFollowing();
    flow.stop();
  });

  return (
    <div
      ref={setLog}
      class={styles['log']}
      hidden={props.isHidden}
      role="log"
      aria-label="Chat"
      style={{ ...describeChatDisplay(display()), translate: `${props.view.roomShift().x}px` }}
    >
      <For each={flow.speeches()}>
        {(speech) => (
          <ChatBubble
            speech={speech}
            box={flow.findBox(speech)}
            speakerCenter={flow.findSpeakerCenter(speech)}
            followSpeaker={(onMove) => followSpeaker(speech, onMove)}
            onMeasure={(size) => flow.resize(speech, size)}
            onPress={() => clickSpeaker(props, speech.speaker)}
          />
        )}
      </For>
    </div>
  );
};
