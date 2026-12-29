import type { Forum } from '@volt/world';
import { Show } from 'solid-js';
import type { ForumControls } from '../forum-controls.ts';
import { PushButton } from '../push-button/push-button.tsx';
import styles from './forums-panel.module.css';

export type ForumTask = 'reading' | 'writing' | 'settings';

interface ForumButtonsProps {
  readonly forum: Forum;
  readonly commands: ForumControls['commands'];
  readonly task: ForumTask;
  readonly onChangeTask: (task: ForumTask) => void;
}

export const ForumButtons = (props: ForumButtonsProps) => {
  const toggle = (task: ForumTask): void => props.onChangeTask(props.task === task ? 'reading' : task);
  return (
    <div class={styles['buttons']}>
      <PushButton onPress={props.commands.browse}>All forums</PushButton>
      <PushButton
        isDisabled={!props.forum.canRead || !props.forum.canStart}
        isPressed={props.task === 'writing'}
        onPress={() => toggle('writing')}
      >
        New thread
      </PushButton>
      <Show when={props.forum.canChangeRules}>
        <PushButton isPressed={props.task === 'settings'} onPress={() => toggle('settings')}>
          Settings
        </PushButton>
      </Show>
      <Show when={props.forum.unreadCount > 0 && props.task === 'reading'}>
        <PushButton onPress={() => props.commands.markRead([props.forum])}>Mark all as read</PushButton>
      </Show>
    </div>
  );
};
