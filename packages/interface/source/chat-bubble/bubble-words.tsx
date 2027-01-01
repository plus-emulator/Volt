import type { Avatar, Speech } from '@volt/world';
import type { JSX } from '@solidjs/web';
import { type Element as SolidElement, Show } from 'solid-js';
import { SpeakerFace } from '../speaker-face/speaker-face.tsx';
import { SpokenText } from './spoken-text.tsx';
import styles from './chat-bubble.module.css';

export interface SpokenWords extends Pick<Speech, 'bubbleStyle' | 'isNameHidden' | 'text' | 'volume'> {
  readonly speaker: Pick<Avatar, 'figure' | 'kind' | 'name'>;
}

interface BubbleWordsProps {
  readonly speech: SpokenWords;
  readonly class?: JSX.ClassValue;
  readonly style?: Record<string, string>;
  readonly ref?: (element: HTMLElement) => void;
  readonly children?: SolidElement;
}

export const BubbleWords = (props: BubbleWordsProps) => (
  <p
    ref={props.ref}
    class={[styles['bubble'], styles[props.speech.volume], props.class]}
    data-bubble={props.speech.bubbleStyle}
    style={props.style}
  >
    <Show when={props.speech.speaker.figure}>
      <SpeakerFace speaker={props.speech.speaker} />
    </Show>
    {props.children}
    <span data-words>
      <SpokenText bubbleStyle={props.speech.bubbleStyle} text={props.speech.text}>
        <Show when={!props.speech.isNameHidden}>
          <b data-name>{props.speech.speaker.name}: </b>
        </Show>
      </SpokenText>
    </span>
  </p>
);
