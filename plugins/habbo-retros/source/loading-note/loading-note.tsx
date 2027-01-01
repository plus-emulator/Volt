import type { PluginApi } from '@volt/plugin-api';
import { Show } from 'solid-js';
import styles from './loading-note.module.css';

interface LoadingNoteProps {
  readonly text?: string | undefined;
  readonly hotel: PluginApi;
}

export const LoadingNote = (props: LoadingNoteProps) => (
  <output class={styles['note']}>
    <span class={styles['loading']}>{props.hotel.text('loading')}</span>
    <Show when={props.text}>
      <span>{props.text}</span>
    </Show>
  </output>
);
