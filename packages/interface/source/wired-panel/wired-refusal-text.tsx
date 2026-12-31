import type { WiredReply } from '@volt/world';
import { Show } from 'solid-js';
import { useWiredTexts } from '../wired-texts.tsx';
import { explainRefusal } from './explain-refusal.ts';
import styles from './wired-panel.module.css';

export const WiredRefusalText = (props: { readonly reply: WiredReply | undefined }) => {
  const text = useWiredTexts();
  const refusal = () =>
    props.reply?.kind === 'refused' ? explainRefusal(props.reply.reason, props.reply.details, text) : undefined;
  return (
    <Show when={refusal()}>
      {(message) => (
        <p class={styles['refusal']} role="alert">
          {message()}
        </p>
      )}
    </Show>
  );
};
