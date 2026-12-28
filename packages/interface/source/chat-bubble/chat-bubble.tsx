import type { Speech } from '@volt/world';
import { createSignal, Loading, onSettled } from 'solid-js';
import type { BubbleBox, BubbleSize } from '../chat-log/stack-bubbles.ts';
import type { RoomView } from '../room-view.ts';
import { SpeakerFace } from '../speaker-face/speaker-face.tsx';
import styles from './chat-bubble.module.css';

interface ChatBubbleProps {
  readonly speech: Speech;
  readonly box: BubbleBox | undefined;
  readonly hasPointer: boolean;
  readonly loadPortrait: RoomView['loadPortrait'];
  readonly onMeasure: (size: BubbleSize) => void;
}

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
      style={{ '--center': `${props.box?.center ?? 0}px`, '--rise': `${props.box?.rise ?? 0}px` }}
    >
      <Loading>
        <SpeakerFace speaker={props.speech.speaker} loadPortrait={props.loadPortrait} />
      </Loading>
      <b>{props.speech.speaker.name}:</b> {props.speech.text}
    </p>
  );
};
