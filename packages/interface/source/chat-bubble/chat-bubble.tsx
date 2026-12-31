import type { Speech } from '@volt/world';
import { createSignal, onSettled, Show } from 'solid-js';
import { WIDEST_BUBBLES } from '../chat-log/describe-chat-display.ts';
import type { BubbleBox, BubbleSize } from '../chat-log/stack-bubbles.ts';
import { AUDIENCE_COLORS } from './audience-colors.ts';
import { BubbleWords } from './bubble-words.tsx';
import styles from './chat-bubble.module.css';

interface ChatBubbleProps {
  readonly speech: Speech;
  readonly box: BubbleBox | undefined;
  readonly hasPointer: boolean;
  readonly onMeasure: (size: BubbleSize) => void;
  readonly onPress: () => void;
}

const describePlace = ({ bubbleWidth }: Speech, box: BubbleBox | undefined): Record<string, string> => ({
  '--center': `${box?.center ?? 0}px`,
  '--pointer-shift': `${box?.pointerShift ?? 0}px`,
  '--rise': `${box?.rise ?? 0}px`,
  ...(bubbleWidth && { '--widest-bubble': WIDEST_BUBBLES[bubbleWidth] }),
});

const hasHiddenName = (bubble: HTMLElement): boolean =>
  bubble.querySelector('[data-name]')?.checkVisibility() === false;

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
    element.addEventListener('click', () => {
      if (!hasHiddenName(element)) props.onPress();
    });
    return () => observer.disconnect();
  });

  return (
    <BubbleWords
      ref={setBubble}
      speech={props.speech}
      class={[styles['floating'], props.hasPointer && styles['pointing'], props.box && styles['placed']]}
      style={describePlace(props.speech, props.box)}
    >
      <Show when={AUDIENCE_COLORS[props.speech.audienceNumber]}>
        {(color) => (
          <span class={styles['audience']} title="Only some players see this" style={{ '--audience-color': color() }} />
        )}
      </Show>
    </BubbleWords>
  );
};
