import { Show } from 'solid-js';
import { followSource } from '../follow-source.ts';
import { PushButton } from '../push-button/push-button.tsx';
import type { SafetyControls } from '../safety-controls.ts';
import styles from './safety-panel.module.css';

interface OwnReportProps {
  readonly controls: SafetyControls;
}

export const OwnReport = (props: OwnReportProps) => {
  const waitingText = followSource(props.controls.reports, (reports) => reports.waitingText);
  return (
    <>
      <Show when={waitingText()} fallback={<p class={styles['text']}>Nothing to show</p>}>
        {(text) => (
          <>
            <p class={styles['text']}>
              <b>Waiting for review:</b> {text()}
            </p>
            <div>
              <PushButton onPress={props.controls.commands.withdrawReport}>Delete this call for help</PushButton>
            </div>
          </>
        )}
      </Show>
      <p class={styles['text']}>
        To report somebody, choose their avatar, a line of past chat, a conversation with a friend, or a message in a
        forum. You can report a room under “This room”.
      </p>
    </>
  );
};
