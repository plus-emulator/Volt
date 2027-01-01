import type { PluginApi } from '@volt/plugin-api';
import { Show } from 'solid-js';
import styles from './saved-hint.module.css';

interface SavedHintProps {
  readonly value: string;
  readonly hotel: PluginApi;
}

const SPLIT_MARK = '\n';

export const SavedHint = (props: SavedHintProps) => {
  const { text } = props.hotel;
  const [before, after] = text('setup.saved_as', { value: SPLIT_MARK }).split(SPLIT_MARK);
  return (
    <Show when={props.value} fallback={text('setup.not_saved')}>
      {before}
      <code class={styles['value']}>{props.value}</code>
      {after}
    </Show>
  );
};
