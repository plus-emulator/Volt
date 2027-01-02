import { Show } from 'solid-js';
import type { LinkControls } from '../link-controls.ts';
import { LinkedText } from '../linked-text/linked-text.tsx';
import { readPlainText } from '../read-plain-text.ts';
import styles from './widget-words.module.css';

interface WidgetWordsProps {
  readonly look: 'caption' | 'text' | 'subcaption';
  readonly words: string;
  readonly links: LinkControls;
}

export const WidgetWords = (props: WidgetWordsProps) => (
  <Show when={props.words}>
    <Show
      when={props.look === 'caption'}
      fallback={
        <p class={styles[props.look]}>
          <LinkedText markup={props.words} links={props.links} hasStyles />
        </p>
      }
    >
      <h3 class={styles['caption']}>{readPlainText(props.words)}</h3>
    </Show>
  </Show>
);
