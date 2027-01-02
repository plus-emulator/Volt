import type { Avatar, Speech } from '@volt/world';
import type { JSX } from '@solidjs/web';
import { type Element as SolidElement, lazy, Loading, Show } from 'solid-js';
import { splitWholeColor } from '../marked-text/read-marked-text.ts';
import { SpeakerFace } from '../speaker-face/speaker-face.tsx';
import { SpokenText } from './spoken-text.tsx';
import styles from './chat-bubble.module.css';

export interface SpokenWords extends Pick<Speech, 'bubbleStyle' | 'isNameHidden' | 'text' | 'volume'> {
  readonly speaker: Pick<Avatar, 'figure' | 'kind' | 'name'>;
}

interface BubbleWordsProps {
  readonly speech: SpokenWords;
  readonly rewording?: string | undefined;
  readonly class?: JSX.ClassValue;
  readonly style?: Record<string, string>;
  readonly ref?: (element: HTMLElement) => void;
  readonly children?: SolidElement;
}

const SpokenLinks = lazy(() => import('./spoken-links.tsx'), { export: 'SpokenLinks' });

const hasLinks = ({ speaker, text }: SpokenWords): boolean => speaker.kind === 'bot' && text.includes('<a ');

const SpeakerName = (props: { readonly speech: SpokenWords }) => (
  <Show when={!props.speech.isNameHidden}>
    <b data-name>{props.speech.speaker.name}: </b>
  </Show>
);

export const describeOriginal = ({ text }: SpokenWords, rewording: string | undefined): string | undefined =>
  rewording === undefined ? undefined : splitWholeColor(text).body;

export const BubbleWords = (props: BubbleWordsProps) => (
  <p
    ref={props.ref}
    class={[styles['bubble'], styles[props.speech.volume], props.class]}
    data-bubble={props.speech.bubbleStyle}
    style={props.style}
    title={describeOriginal(props.speech, props.rewording)}
  >
    <Show when={props.speech.speaker.figure}>
      <SpeakerFace speaker={props.speech.speaker} />
    </Show>
    {props.children}
    <span data-words>
      <Show
        when={props.rewording === undefined && hasLinks(props.speech)}
        fallback={
          <SpokenText bubbleStyle={props.speech.bubbleStyle} text={props.speech.text} rewording={props.rewording}>
            <SpeakerName speech={props.speech} />
          </SpokenText>
        }
      >
        <SpeakerName speech={props.speech} />
        <Loading>
          <SpokenLinks markup={props.speech.text} />
        </Loading>
      </Show>
    </span>
  </p>
);
