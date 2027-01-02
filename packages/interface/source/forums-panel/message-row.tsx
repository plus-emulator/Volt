import type { ForumMessage } from '@volt/world';
import { Show } from 'solid-js';
import { useWindowTexts } from '../window-texts.tsx';
import { describeMessageAge } from '../describe-message-age.ts';
import { canRead, describeModeration } from './describe-moderation.ts';
import viewStyles from './forum-view.module.css';
import type { OpenThreadProps } from './forums-panel-props.ts';
import { MessageAuthor } from './message-author.tsx';
import { MessageCommands } from './message-commands.tsx';
import styles from './message-row.module.css';
import { MessageText } from './message-text.tsx';

export interface MessageRowProps extends OpenThreadProps {
  readonly message: ForumMessage;
  readonly onQuote: (message: ForumMessage) => void;
}

export const MessageRow = (props: MessageRowProps) => {
  const readText = useWindowTexts();
  const isNew = () => props.message.position >= props.open.firstUnreadPosition;
  return (
    <li class={styles['message']} data-visibility={isNew() ? 'new' : props.message.visibility}>
      <header class={[viewStyles['messageBar'], styles['bar']]}>
        <span class={styles['time']}>{describeMessageAge(readText, props.message.sentAt)}</span>
        <MessageCommands {...props} />
      </header>
      <div class={styles['body']}>
        <MessageAuthor message={props.message} onOpenProfile={props.controls.profile.commands.open} />
        <div class={styles['text']}>
          <Show
            when={canRead(props.forum, props.message)}
            fallback={<p class={styles['words']}>{describeModeration(readText, 'message', props.message)}</p>}
          >
            <MessageText text={props.message.text} />
          </Show>
        </div>
      </div>
    </li>
  );
};
