import { Portal } from '@solidjs/web';
import type { Preferences } from '@volt/world';
import { createSignal } from 'solid-js';
import look from '../wired-panel/box-look.module.css';
import palettes from '../wired-panel/box-palettes.module.css';
import { Panel } from '../panel/panel.tsx';
import type { WindowRules } from '../panel/window-rules.ts';
import { LongTextField } from '../text-field/long-text-field.tsx';
import { findBoxFrame, type WiredStyle } from '../wired-styles.ts';
import { useWiredTexts } from '../wired-texts.tsx';
import { insertWords, toggleTag } from './change-words.ts';
import styles from './message-editor.module.css';
import { MessagePreview, type PreviewLook } from './message-preview.tsx';
import { MessageToolbar } from './message-toolbar.tsx';

const EDITOR_RULES: WindowRules = { size: [700, 'auto'], place: 'center', isKeptInside: true };

interface MessageEditorProps {
  readonly words: string;
  readonly longest: number;
  readonly look: PreviewLook;
  readonly placeholders: readonly string[];
  readonly preferences: Preferences;
  readonly wiredStyle: WiredStyle;
  readonly clean: ((words: string) => string) | undefined;
  readonly onChange: (words: string) => void;
  readonly onClose: () => void;
}

export const MessageEditor = (props: MessageEditorProps) => {
  const text = useWiredTexts();
  const [lastColor, setLastColor] = createSignal('#8b1919');
  let editor: HTMLElement | undefined;
  const changeField = (change: (field: HTMLTextAreaElement) => void, color?: string) => {
    const field = editor?.querySelector('textarea');
    if (!field) return;
    change(field);
    if (field.value === props.words) return;
    props.onChange(field.value);
    if (color) setLastColor(color);
  };
  return (
    <Portal>
      <Panel
        title={text('wiredfurni.params.message_editor.title')}
        frame={findBoxFrame(props.wiredStyle)}
        rules={EDITOR_RULES}
        onClose={props.onClose}
      >
        <div
          ref={(element) => {
            editor = element;
          }}
          class={[look['box'], palettes['palettes'], styles['editor']]}
          data-wired-style={props.wiredStyle}
        >
          <MessageToolbar
            placeholders={props.placeholders}
            length={props.words.length}
            longest={props.longest}
            lastColor={lastColor()}
            onTag={(tag, color) => changeField((field) => toggleTag(field, tag), color)}
            onInsert={(words) => changeField((field) => insertWords(field, words))}
          />
          <LongTextField
            label={text('wiredfurni.params.message_editor.title')}
            text={props.words}
            longestText={props.longest}
            clean={props.clean}
            onInput={props.onChange}
          />
          <MessagePreview look={props.look} words={props.words} preferences={props.preferences} />
        </div>
      </Panel>
    </Portal>
  );
};
