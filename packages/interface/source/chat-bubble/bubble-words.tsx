import type { Avatar, Speech } from '@volt/world';
import type { JSX } from '@solidjs/web';
import { type Element as SolidElement, Show } from 'solid-js';
import { SpeakerFace } from '../speaker-face/speaker-face.tsx';
import styles from './chat-bubble.module.css';

interface SpokenWords extends Pick<Speech, 'bubbleStyle' | 'isNameHidden' | 'text' | 'volume'> {
  readonly speaker: Pick<Avatar, 'figure' | 'kind' | 'name'>;
}

interface BubbleWordsProps {
  readonly speech: SpokenWords;
  readonly class?: JSX.ClassValue;
  readonly style?: Record<string, string>;
  readonly ref?: (element: HTMLElement) => void;
  readonly children?: SolidElement;
}

const BOT_BUBBLE_STYLE = 2;

const findBubbleStyle = ({ bubbleStyle, speaker }: SpokenWords): number =>
  speaker.kind === 'bot' ? BOT_BUBBLE_STYLE : bubbleStyle;

export const BubbleWords = (props: BubbleWordsProps) => (
  <p
    ref={props.ref}
    class={[styles['bubble'], styles[props.speech.volume], props.class]}
    data-bubble={findBubbleStyle(props.speech)}
    style={props.style}
  >
    <SpeakerFace speaker={props.speech.speaker} />
    {props.children}
    <Show when={!props.speech.isNameHidden}>
      <b data-name>{props.speech.speaker.name}: </b>
    </Show>
    {props.speech.text}
  </p>
);
