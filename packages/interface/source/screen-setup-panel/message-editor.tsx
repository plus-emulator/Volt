import type { ScreenMessage } from '@volt/world';
import { createMemo, Show } from 'solid-js';
import { MarkedText } from '../marked-text/marked-text.tsx';
import { readMarkedText } from '../marked-text/read-marked-text.ts';
import frameStyles from '../panel/frame.module.css';
import { followFrame } from '../panel/frames.ts';
import { PanelHeader } from '../panel/panel-header.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import { MessageContent } from '../wired-screens/message-content.tsx';
import { TITLE_KEYS } from '../wired-screens/usual-texts.ts';
import { EditableText } from './editable-text.tsx';
import { MessageButtons } from './message-buttons.tsx';
import styles from './message-editor.module.css';
import { LONGEST_TITLE } from './screen-limits.ts';

interface MessageEditorProps {
  readonly title: string;
  readonly message: ScreenMessage;
  readonly onTitle: (title: string) => void;
  readonly onMessage: (message: ScreenMessage) => void;
}

const LONGEST_BODY = 2000;
const ignore = (): void => undefined;

export const MessageEditor = (props: MessageEditorProps) => {
  const readText = useWindowTexts();
  const frame = followFrame(() => `dialog-${props.message.kind}` as const);
  const body = createMemo(() => readMarkedText(props.message.body));
  const change = (part: Partial<ScreenMessage>): void => props.onMessage({ ...props.message, ...part });
  const usualTitle = () => readText(TITLE_KEYS[props.message.kind]);
  return (
    <div class={styles['preview']}>
      <div class={[frameStyles['frame'], styles['frame']]} data-frame={frame()?.shape} style={frame()?.style} inert>
        <PanelHeader title={readText('wired.ui.room_source')} onClose={ignore} />
      </div>
      <div class={styles['content']}>
        <MessageContent
          kind={props.message.kind}
          hasOtherButton={props.message.otherButton !== undefined}
          title={
            <EditableText
              look="title"
              label={readText('wired.ui.title')}
              text={props.title}
              longestText={LONGEST_TITLE}
              onChange={props.onTitle}
            >
              {props.title || usualTitle()}
            </EditableText>
          }
          body={
            <EditableText
              look="body"
              label={readText('wired.ui.editor.title')}
              text={props.message.body}
              longestText={LONGEST_BODY}
              onChange={(written) => change({ body: written })}
            >
              <Show when={props.message.body} fallback={readText('wired.ui.editor.empty_body')}>
                <MarkedText runs={body()} />
              </Show>
            </EditableText>
          }
          buttons={<MessageButtons message={props.message} onChange={change} />}
        />
      </div>
    </div>
  );
};
