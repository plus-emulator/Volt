import type { Preferences, Speech } from '@volt/world';
import { createMemo } from 'solid-js';
import { BubbleWords } from '../chat-bubble/bubble-words.tsx';
import { describeChatDisplay, WIDEST_BUBBLES } from '../chat-log/describe-chat-display.ts';
import { followSource } from '../follow-source.ts';
import { useWiredTexts } from '../wired-texts.tsx';
import styles from './message-editor.module.css';

export type PreviewLook = Pick<Speech, 'bubbleStyle' | 'bubbleWidth' | 'isNameHidden' | 'volume'> & {
  readonly name: string;
};

interface MessagePreviewProps {
  readonly look: PreviewLook;
  readonly words: string;
  readonly preferences: Preferences;
}

export const MessagePreview = (props: MessagePreviewProps) => {
  const text = useWiredTexts();
  const display = followSource(props.preferences, (source) => source.chatDisplay);
  const speech = createMemo(() => ({
    ...props.look,
    text: props.words,
    speaker: { name: props.look.name, figure: '', kind: 'player' as const },
  }));
  const describeWidth = () =>
    props.look.bubbleWidth ? { '--widest-bubble': WIDEST_BUBBLES[props.look.bubbleWidth] } : {};
  return (
    <div class={styles['preview']} style={{ ...describeChatDisplay(display()), ...describeWidth() }}>
      <span class={styles['previewTitle']}>{text('wiredfurni.params.message_editor.preview.title')}</span>
      <div class={styles['previewArea']}>
        <BubbleWords speech={speech()} />
      </div>
    </div>
  );
};
