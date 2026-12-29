import type { ForumMessage } from '@volt/world';
import { createSignal, Show } from 'solid-js';
import { VirtualList } from '../virtual-list/virtual-list.tsx';
import { Well } from '../well/well.tsx';
import { describeAudience } from './describe-audience.ts';
import { ForumHeading } from './forum-heading.tsx';
import type { ThreadPageProps } from './forums-panel-props.ts';
import styles from './forums-panel.module.css';
import { MessageRow } from './message-row.tsx';
import { MissingMessage } from './missing-message.tsx';
import { MessageForm } from './message-form.tsx';
import { writeQuote } from './write-quote.ts';
import { ThreadButtons } from './thread-buttons.tsx';

const LIKELY_MESSAGE_HEIGHT = 128;

export const ThreadPage = (props: ThreadPageProps) => {
  const { commands, forums } = props.groups.forums;
  const [draft, setDraft] = createSignal('');
  const thread = () => props.open.thread;
  const canReply = () => props.forum.canReply && (!thread().isLocked || props.forum.canModerate);
  const repliers = () => (props.forum.canReply ? props.forum.rules.moderators : props.forum.rules.repliers);
  const quote = (message: ForumMessage): void => {
    setDraft((text) => `${text}${text === '' ? '' : '\n'}${writeQuote(message)}`);
  };
  return (
    <>
      <ForumHeading {...props} />
      <h4 class={styles['title']}>{thread().title}</h4>
      <div class={styles['list']}>
        <Well>
          <VirtualList
            count={thread().messageCount}
            firstPosition={Math.min(props.open.firstUnreadPosition, thread().messageCount - 1)}
            likelyRowHeight={LIKELY_MESSAGE_HEIGHT}
            isLastRowOwn={props.open.messages.get(thread().messageCount - 1)?.authorId === props.player.details?.id}
          >
            {(position) => (
              <Show
                when={props.open.messages.get(position)}
                fallback={<MissingMessage onMissing={() => commands.requestMessage(position)} />}
              >
                {(message) => (
                  <MessageRow {...props} message={message()} canReply={canReply()} onQuote={() => quote(message())} />
                )}
              </Show>
            )}
          </VirtualList>
        </Well>
      </div>
      <ThreadButtons {...props} />
      <Show when={canReply()} fallback={<p>Only {describeAudience(repliers())} can reply here.</p>}>
        <MessageForm
          forums={forums}
          text={draft()}
          onTextChange={setDraft}
          onSend={() => commands.reply(thread().id, draft().trim())}
        />
      </Show>
    </>
  );
};
