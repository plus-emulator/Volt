import type { Preferences } from '@volt/world';
import { type Accessor, createSignal, For, onCleanup } from 'solid-js';
import { ChatBubble, type FloatingWords } from '../chat-bubble/chat-bubble.tsx';
import { followSource } from '../follow-source.ts';
import { BubbleFlow } from './bubble-flow.ts';
import { describeChatDisplay } from './describe-chat-display.ts';
import styles from './chat-log.module.css';

interface BubbleLogProps<Words extends FloatingWords> {
  readonly isHidden: boolean;
  readonly preferences: Preferences;
  readonly readShift: () => number;
  readonly listen: (add: (speech: Words, speakerCenter: number) => void) => () => void;
  readonly followSpeaker?: (speech: Words, onMove: (center: number | undefined) => void) => () => void;
  readonly onPress?: (speech: Words) => void;
  readonly findRewording?: (speech: Words) => string | undefined;
}

const createFlow = <Words extends FloatingWords>(
  props: BubbleLogProps<Words>,
  log: Accessor<HTMLElement | undefined>,
): BubbleFlow<Words> =>
  new BubbleFlow({
    findVisibleSpan: () => {
      const start = -props.readShift();
      return { start, end: start + (log()?.clientWidth ?? 0) };
    },
    findHighestRise: () => log()?.clientHeight ?? 0,
    readDisplay: () => props.preferences.chatDisplay,
  });

export const BubbleLog = <Words extends FloatingWords>(props: BubbleLogProps<Words>) => {
  const [log, setLog] = createSignal<HTMLElement>();
  const display = followSource(props.preferences, (source) => source.chatDisplay);
  const flow = createFlow(props, log);
  const stopListening = props.listen((speech, speakerCenter) => {
    if (!document.hidden && !props.isHidden) flow.add(speech, speakerCenter);
  });
  onCleanup(() => {
    stopListening();
    flow.stop();
  });

  return (
    <div
      ref={setLog}
      class={styles['log']}
      hidden={props.isHidden}
      role="log"
      aria-label="Chat"
      style={{ ...describeChatDisplay(display()), translate: `${props.readShift()}px` }}
    >
      <For each={flow.speeches()}>
        {(speech) => {
          const [isOriginalWanted, setIsOriginalWanted] = createSignal(false);
          const rewording = () => props.findRewording?.(speech);
          return (
            <ChatBubble
              speech={speech}
              rewording={isOriginalWanted() ? undefined : rewording()}
              box={flow.findBox(speech)}
              speakerCenter={flow.findSpeakerCenter(speech)}
              followSpeaker={(onMove) => props.followSpeaker?.(speech, onMove)}
              onMeasure={(size) => flow.resize(speech, size)}
              onPress={({ pointerType }) => {
                if (pointerType === 'touch' && rewording()) setIsOriginalWanted((isWanted) => !isWanted);
                else props.onPress?.(speech);
              }}
            />
          );
        }}
      </For>
    </div>
  );
};
