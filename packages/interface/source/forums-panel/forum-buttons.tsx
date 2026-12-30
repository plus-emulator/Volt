import { Show } from 'solid-js';
import { PushButton } from '../push-button/push-button.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import { describeRefusal } from './describe-audience.ts';
import type { ForumPageProps } from './forums-panel-props.ts';
import styles from './forums-panel.module.css';

interface ForumButtonsProps extends ForumPageProps {
  readonly onStartThread: () => void;
}

export const ForumButtons = (props: ForumButtonsProps) => {
  const readText = useWindowTexts();
  const { commands } = props.groups.forums;
  return (
    <div class={styles['buttons']}>
      <PushButton onPress={commands.browse}>{readText('groupforum.view.back')}</PushButton>
      <Show when={props.forum.unreadCount > 0}>
        <PushButton onPress={() => commands.markRead([props.forum])}>
          {readText('groupforum.view.mark_read')}
        </PushButton>
      </Show>
      <PushButton
        isMainAction
        isDisabled={!props.forum.canRead || !props.forum.canStart}
        onPress={() => props.onStartThread()}
      >
        {readText('groupforum.view.start_thread')}
      </PushButton>
      <Show when={props.forum.canRead && !props.forum.canStart}>
        <p>{describeRefusal(readText, props.forum.rules.starters, 'post_thread')}</p>
      </Show>
    </div>
  );
};
