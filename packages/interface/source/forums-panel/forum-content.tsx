import type { ForumMessage } from '@volt/world';
import { Match, Switch } from 'solid-js';
import { followSource } from '../follow-source.ts';
import type { createMessageDraft } from './create-message-draft.ts';
import type { OpenForumProps } from './forums-panel-props.ts';
import { MessageList } from './message-list.tsx';
import { ThreadList } from './thread-list.tsx';

interface ForumContentProps extends OpenForumProps {
  readonly draft: ReturnType<typeof createMessageDraft>;
  readonly onWrite: () => void;
}

export const ForumContent = (props: ForumContentProps) => {
  const { openForum } = props.controls.groups.forums;
  const threadPage = followSource(openForum, (source) => source.threadPage);
  const openThread = followSource(openForum, (source) => source.openThread);
  const shownThread = () => {
    const open = openThread();
    return open?.page && { open, page: open.page };
  };
  const startThread = (): void => {
    props.onWrite();
    props.draft.start(props.forum.groupId);
  };
  const reply = (): void => {
    props.onWrite();
    props.draft.start(props.forum.groupId, openThread()?.thread);
  };
  const quote = (message: ForumMessage): void => {
    const thread = openThread()?.thread;
    if (!thread) return;
    props.onWrite();
    props.draft.quote(props.forum.groupId, thread, message);
  };
  return (
    <Switch>
      <Match when={shownThread()}>
        {(shown) => <MessageList {...props} open={shown().open} page={shown().page} onWrite={reply} onQuote={quote} />}
      </Match>
      <Match when={threadPage()}>{(page) => <ThreadList {...props} page={page()} onWrite={startThread} />}</Match>
    </Switch>
  );
};
