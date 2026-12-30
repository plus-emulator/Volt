import type { ForumThread } from '@volt/world';
import { Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { IconCommand } from './icon-command.tsx';
import styles from './row-list.module.css';

interface ThreadMarksProps {
  readonly thread: ForumThread;
  readonly canChange: boolean;
  readonly onChange: (thread: ForumThread) => void;
}

export const ThreadMarks = (props: ThreadMarksProps) => {
  const lock = () => (props.thread.isLocked ? 'thread-locked' : 'thread-unlocked');
  const pin = () => (props.thread.isPinned ? 'thread-pinned' : 'thread-unpinned');
  return (
    <span class={styles['marks']}>
      <Show
        when={props.canChange}
        fallback={
          <>
            <Show when={props.thread.isLocked}>
              <ArtIcon name={lock()} title="Locked" />
            </Show>
            <Show when={props.thread.isPinned}>
              <ArtIcon name={pin()} title="Pinned" />
            </Show>
          </>
        }
      >
        <IconCommand
          icon={lock()}
          title={props.thread.isLocked ? 'Unlock' : 'Lock'}
          onPress={() => props.onChange({ ...props.thread, isLocked: !props.thread.isLocked })}
        />
        <IconCommand
          icon={pin()}
          title={props.thread.isPinned ? 'Unpin' : 'Pin'}
          onPress={() => props.onChange({ ...props.thread, isPinned: !props.thread.isPinned })}
        />
      </Show>
    </span>
  );
};
