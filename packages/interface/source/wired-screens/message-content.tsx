import type { ScreenMessage } from '@volt/world';
import type { Element as SolidElement } from 'solid-js';
import { loadPanelArt } from '../panel-art.ts';
import styles from './message-content.module.css';

interface MessageContentProps {
  readonly kind: ScreenMessage['kind'];
  readonly hasOtherButton: boolean;
  readonly title: SolidElement;
  readonly body: SolidElement;
  readonly buttons: SolidElement;
}

export const MessageContent = (props: MessageContentProps) => {
  loadPanelArt('wired-screens');
  return (
    <div class={styles['message']} data-kind={props.kind}>
      <div class={styles['title']}>{props.title}</div>
      <div class={styles['body']}>{props.body}</div>
      <footer class={styles['buttons']} data-pair={props.hasOtherButton ? '' : undefined}>
        {props.buttons}
      </footer>
    </div>
  );
};
