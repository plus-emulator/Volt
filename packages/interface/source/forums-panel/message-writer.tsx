import type { ForumThread } from '@volt/world';
import { LinkedText } from '../linked-text/linked-text.tsx';
import type { Place } from '../panel/window-rules.ts';
import { useWindowTexts } from '../window-texts.tsx';
import { createWriting } from './create-writing.ts';
import { ForumButtons } from './forum-buttons.tsx';
import type { OpenForumProps } from './forums-panel-props.ts';
import { MessageFields } from './message-fields.tsx';
import styles from './message-writer.module.css';
import { SideWindow } from './side-window.tsx';

interface MessageWriterProps extends OpenForumProps {
  readonly thread: ForumThread | undefined;
  readonly text: string;
  readonly place: Place;
  readonly onTextChange: (text: string) => void;
  readonly onClose: () => void;
}

export const MessageWriter = (props: MessageWriterProps) => {
  const readText = useWindowTexts();
  const { commands, forums } = props.controls.groups.forums;
  const writing = createWriting({
    forums,
    thread: () => props.thread,
    text: () => props.text,
    onSend: (title) => {
      if (props.thread) commands.reply(props.thread.id, props.text.trim());
      else commands.startThread(title, props.text.trim());
    },
    onSent: () => props.onClose(),
  });
  return (
    <SideWindow
      {...props}
      title={readText('groupforum.compose.window_title')}
      size={[455, 470]}
      resize={{ width: [455], height: [455] }}
    >
      <MessageFields
        heading={readText(props.thread ? 'groupforum.compose.subject_replying_to' : 'groupforum.compose.subject')}
        title={props.thread ? props.thread.title : writing.title()}
        text={props.text}
        isTitleFixed={props.thread !== undefined || writing.isSending()}
        isTextFixed={writing.isSending()}
        help={<LinkedText markup={readText('groupforum.compose.formatting_help')} links={props.controls.links} />}
        onTitleChange={writing.setTitle}
        onTextChange={props.onTextChange}
      />
      <div class={styles['buttons']}>
        <ForumButtons
          cancelTitle={readText('groupforum.compose.cancel')}
          sendTitle={readText('groupforum.compose.post')}
          canSend={writing.canSend()}
          onCancel={props.onClose}
          onSend={writing.send}
        />
      </div>
      <output class={styles['status']}>{writing.status()}</output>
    </SideWindow>
  );
};
