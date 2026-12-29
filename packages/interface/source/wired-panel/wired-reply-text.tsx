import type { Wired } from '@volt/world';
import { Match, Switch } from 'solid-js';
import { followSource } from '../follow-source.ts';
import { explainRefusal } from './explain-refusal.ts';
import styles from './wired-panel.module.css';

export const WiredReplyText = (props: { readonly wired: Wired }) => {
  const reply = followSource(props.wired, (wired) => wired.reply);
  const refusal = () => {
    const received = reply();
    return received?.kind === 'refused' ? explainRefusal(received.reason, received.details) : undefined;
  };
  return (
    <Switch>
      <Match when={reply()?.kind === 'saved'}>
        <output class={styles['hint']}>Saved.</output>
      </Match>
      <Match when={refusal()}>
        {(message) => (
          <p class={styles['refusal']} role="alert">
            {message()}
          </p>
        )}
      </Match>
    </Switch>
  );
};
