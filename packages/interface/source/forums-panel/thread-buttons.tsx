import { Show } from 'solid-js';
import { followSource } from '../follow-source.ts';
import { PushButton } from '../push-button/push-button.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import { canChangeVisibility } from './can-change-visibility.ts';
import type { ThreadPageProps } from './forums-panel-props.ts';
import styles from './forums-panel.module.css';

export const ThreadButtons = (props: ThreadPageProps) => {
  const readText = useWindowTexts();
  const { commands } = props.groups.forums;
  const thread = () => props.open.thread;
  const ownId = followSource(props.player, ({ details }) => details?.id);
  const report = (): void => {
    const { authorId, authorName, id } = thread();
    const { groupId } = props.forum;
    props.onReport({
      kind: 'forum',
      accountId: authorId,
      name: authorName,
      groupId,
      threadId: id,
      messageId: undefined,
    });
  };
  return (
    <div class={styles['buttons']}>
      <PushButton onPress={commands.leaveThread}>{readText('groupforum.view.back')}</PushButton>
      <Show when={props.forum.canModerate}>
        <PushButton
          isPressed={thread().isPinned}
          onPress={() => commands.changeThread({ ...thread(), isPinned: !thread().isPinned })}
        >
          {thread().isPinned ? 'Unpin' : 'Pin'}
        </PushButton>
        <PushButton
          isPressed={thread().isLocked}
          onPress={() => commands.changeThread({ ...thread(), isLocked: !thread().isLocked })}
        >
          {thread().isLocked ? 'Unlock' : 'Lock'}
        </PushButton>
      </Show>
      <Show when={canChangeVisibility(props.forum, thread().visibility)}>
        <PushButton onPress={() => commands.moderateThread(thread())}>
          {thread().visibility === 'visible' ? 'Hide' : 'Restore'}
        </PushButton>
      </Show>
      <Show when={thread().authorId !== ownId()}>
        <PushButton onPress={report}>Report</PushButton>
      </Show>
    </div>
  );
};
