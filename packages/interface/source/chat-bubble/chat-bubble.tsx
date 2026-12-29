import type { Speech } from '@volt/world';
import { createSignal, Loading, onSettled, Show } from 'solid-js';
import { WIDEST_BUBBLES } from '../chat-log/describe-chat-display.ts';
import type { BubbleBox, BubbleSize } from '../chat-log/stack-bubbles.ts';
import type { RoomView } from '../room-view.ts';
import { SpeakerFace } from '../speaker-face/speaker-face.tsx';
import { AUDIENCE_COLORS } from './audience-colors.ts';
import styles from './chat-bubble.module.css';

interface ChatBubbleProps {
  readonly speech: Speech;
  readonly box: BubbleBox | undefined;
  readonly hasPointer: boolean;
  readonly loadPortrait: RoomView['loadPortrait'];
  readonly onMeasure: (size: BubbleSize) => void;
}

const BOT_BUBBLE_STYLE = 2;

const findBubbleStyle = ({ bubbleStyle, speaker }: Speech): number =>
  speaker.kind === 'bot' ? BOT_BUBBLE_STYLE : bubbleStyle;

const describePlace = ({ bubbleWidth }: Speech, box: BubbleBox | undefined): Record<string, string> => ({
  '--center': `${box?.center ?? 0}px`,
  '--pointer-shift': `${box?.pointerShift ?? 0}px`,
  '--rise': `${box?.rise ?? 0}px`,
  ...(bubbleWidth && { '--widest-bubble': WIDEST_BUBBLES[bubbleWidth] }),
});

export const ChatBubble = (props: ChatBubbleProps) => {
  const [bubble, setBubble] = createSignal<HTMLElement>();

  onSettled(() => {
    const element = bubble();
    if (!element) return undefined;
    const observer = new ResizeObserver(([entry]) => {
      const [size] = entry?.borderBoxSize ?? [];
      if (size) props.onMeasure({ width: size.inlineSize, height: size.blockSize });
    });
    observer.observe(element);
    return () => observer.disconnect();
  });

  return (
    <p
      ref={setBubble}
      class={[
        styles['bubble'],
        styles[props.speech.volume],
        props.hasPointer && styles['pointing'],
        props.box && styles['placed'],
      ]}
      data-bubble={findBubbleStyle(props.speech)}
      style={describePlace(props.speech, props.box)}
    >
      <Loading>
        <SpeakerFace speaker={props.speech.speaker} loadPortrait={props.loadPortrait} />
      </Loading>
      <Show when={AUDIENCE_COLORS[props.speech.audienceNumber]}>
        {(color) => (
          <span class={styles['audience']} title="Only some players see this" style={{ '--audience-color': color() }} />
        )}
      </Show>
      <Show when={!props.speech.isNameHidden}>
        <b data-name>{props.speech.speaker.name}: </b>
      </Show>
      {props.speech.text}
    </p>
  );
};
