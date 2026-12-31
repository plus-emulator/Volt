import type { Speech } from '@volt/world';
import { createSignal, onSettled, Show } from 'solid-js';
import type { BubbleSize } from '../chat-log/bubble-flow.ts';
import { WIDEST_BUBBLES } from '../chat-log/describe-chat-display.ts';
import type { BubbleBox } from '../chat-log/stack-bubbles.ts';
import { AUDIENCE_COLORS } from './audience-colors.ts';
import { BubbleWords, type SpokenWords } from './bubble-words.tsx';
import { PLAIN_STACKING, readStacking, type Stacking } from './read-stacking.ts';
import styles from './chat-bubble.module.css';

export interface FloatingWords extends SpokenWords, Pick<Speech, 'audienceNumber' | 'bubbleWidth'> {}

interface ChatBubbleProps {
  readonly speech: FloatingWords;
  readonly box: BubbleBox | undefined;
  readonly speakerCenter: number;
  readonly followSpeaker: (onMove: (center: number | undefined) => void) => (() => void) | undefined;
  readonly onMeasure: (size: BubbleSize) => void;
  readonly onPress: () => void;
}

const hasHiddenName = (bubble: HTMLElement): boolean =>
  bubble.querySelector('[data-name]')?.checkVisibility() === false;

const describePlace = ({ box, speech }: ChatBubbleProps, [left, top]: Stacking, pointedCenter: number) => {
  const start = Math.trunc((box?.start ?? 0) - left);
  return {
    '--place': `${start}px ${Math.trunc(-top - (box?.rise ?? 0))}px`,
    '--pointer': `${Math.trunc(pointedCenter - start)}px`,
    ...(speech.bubbleWidth && { '--widest-bubble': WIDEST_BUBBLES[speech.bubbleWidth] }),
  };
};

export const ChatBubble = (props: ChatBubbleProps) => {
  const [bubble, setBubble] = createSignal<HTMLElement>();
  const [stacking, setStacking] = createSignal(PLAIN_STACKING);
  const [pointedCenter, setPointedCenter] = createSignal<number>();

  onSettled(() => {
    const element = bubble();
    if (!element) return undefined;
    const observer = new ResizeObserver(([entry]) => {
      const [size] = entry?.borderBoxSize ?? [];
      if (!size) return;
      const [, , across, down] = setStacking(readStacking(element));
      props.onMeasure({ width: size.inlineSize - across, height: size.blockSize - down });
    });
    observer.observe(element);
    const stopFollowing = props.followSpeaker(setPointedCenter);
    element.addEventListener('click', () => {
      if (!hasHiddenName(element)) props.onPress();
    });
    return () => {
      observer.disconnect();
      stopFollowing?.();
    };
  });

  return (
    <BubbleWords
      ref={setBubble}
      speech={props.speech}
      class={[styles['floating'], props.box && styles['placed']]}
      style={describePlace(props, stacking(), pointedCenter() ?? props.speakerCenter)}
    >
      <Show when={AUDIENCE_COLORS[props.speech.audienceNumber]}>
        {(color) => (
          <span
            class={styles['audience']}
            data-audience
            title="Only some players see this"
            style={{ '--audience-color': color() }}
          />
        )}
      </Show>
    </BubbleWords>
  );
};
