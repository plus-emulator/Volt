import type { Speech } from '@volt/world';
import { createMemo, createSignal, onSettled, Show } from 'solid-js';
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
  readonly rewording: string | undefined;
  readonly box: BubbleBox | undefined;
  readonly speakerCenter: number;
  readonly followSpeaker: (onMove: (center: number | undefined) => void) => (() => void) | undefined;
  readonly onMeasure: (size: BubbleSize) => void;
  readonly onPress: (event: PointerEvent) => void;
}

const hasHiddenName = (bubble: HTMLElement): boolean =>
  bubble.querySelector('[data-name]')?.checkVisibility() === false;

const findStart = ({ box }: ChatBubbleProps, [left]: Stacking): number => Math.trunc((box?.start ?? 0) - left);

const limitPointer = (pointer: number, width: number): number => Math.max(0, Math.min(Math.trunc(pointer), width));

const describePlace = (props: ChatBubbleProps, stacking: Stacking, pointer: number) => ({
  '--place': `${findStart(props, stacking)}px ${Math.trunc(-stacking[1] - (props.box?.rise ?? 0))}px`,
  '--pointer': `${pointer}px`,
  ...(props.speech.bubbleWidth && { '--widest-bubble': WIDEST_BUBBLES[props.speech.bubbleWidth] }),
});

export const ChatBubble = (props: ChatBubbleProps) => {
  const [bubble, setBubble] = createSignal<HTMLElement>();
  const [stacking, setStacking] = createSignal(PLAIN_STACKING);
  const [pointedCenter, setPointedCenter] = createSignal<number>();
  const [width, setWidth] = createSignal(Number.POSITIVE_INFINITY);
  const center = () => pointedCenter() ?? props.speakerCenter;
  const pointer = createMemo(() => limitPointer(center() - findStart(props, stacking()), width()));

  onSettled(() => {
    const element = bubble();
    if (!element) return undefined;
    const observer = new ResizeObserver(([entry]) => {
      const [size] = entry?.borderBoxSize ?? [];
      if (!size) return;
      const [, , across, down] = setStacking(readStacking(element));
      setWidth(Math.ceil(size.inlineSize));
      props.onMeasure({ width: size.inlineSize - across, height: size.blockSize - down });
    });
    observer.observe(element);
    const stopFollowing = props.followSpeaker(setPointedCenter);
    element.addEventListener('click', (event) => {
      if (!hasHiddenName(element)) props.onPress(event);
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
      rewording={props.rewording}
      class={[styles['floating'], props.box && styles['placed']]}
      style={describePlace(props, stacking(), pointer())}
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
