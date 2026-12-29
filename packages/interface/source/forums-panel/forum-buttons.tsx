import { Show } from 'solid-js';
import { PushButton } from '../push-button/push-button.tsx';
import { describeAudience } from './describe-audience.ts';
import type { ForumPageProps } from './forums-panel-props.ts';
import styles from './forums-panel.module.css';

interface ForumButtonsProps extends ForumPageProps {
  readonly onStartThread: () => void;
}

export const ForumButtons = (props: ForumButtonsProps) => {
  const { commands } = props.groups.forums;
  return (
    <div class={styles['buttons']}>
      <PushButton onPress={commands.browse}>All forums</PushButton>
      <Show when={props.forum.unreadCount > 0}>
        <PushButton onPress={() => commands.markRead([props.forum])}>Mark all as read</PushButton>
      </Show>
      <PushButton
        isMainAction
        isDisabled={!props.forum.canRead || !props.forum.canStart}
        onPress={() => props.onStartThread()}
      >
        New thread
      </PushButton>
      <Show when={props.forum.canRead && !props.forum.canStart}>
        <p>Only {describeAudience(props.forum.rules.starters)} can start a thread.</p>
      </Show>
    </div>
  );
};
