import type { Friend, PluginApi } from '@volt/plugin-api';
import { createEffect, onCleanup, untrack } from 'solid-js';
import { TypingReporter } from '../typing-reporter.ts';
import styles from './typing-line.module.css';

interface TypingLineProps {
  readonly friend: Friend;
  readonly text: string;
  readonly isFriendTyping: boolean;
  readonly hotel: PluginApi;
}

export const TypingLine = (props: TypingLineProps) => {
  const reporter = untrack(() => new TypingReporter(props.hotel, props.friend.id));
  onCleanup(() => reporter.stop());

  createEffect(
    () => props.text.trim(),
    (text) => {
      if (text === '') reporter.stop();
      else reporter.type();
    },
  );

  return (
    <output class={styles['line']}>
      {props.isFriendTyping ? props.hotel.text('typing', { name: props.friend.name }) : ''}
    </output>
  );
};
