import type { WiredScreen } from '@volt/world';
import { createSignal, Show } from 'solid-js';
import { WiredFormWindow } from '../wired-form-window/wired-form-window.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import { readChoices, readKeyboard, readMessage } from '../wired-screens/read-content.ts';
import { ChoicesEditor } from './choices-editor.tsx';
import { KeyboardEditor } from './keyboard-editor.tsx';
import { MessageEditor } from './message-editor.tsx';
import { WindowSections } from './window-sections.tsx';

interface ScreenSetupFormProps {
  readonly screen: WiredScreen;
  readonly onSave: (screen: WiredScreen) => void;
  readonly onClose: () => void;
}

const TITLE_KEYS = {
  notification: 'wired.ui.configuration.title.0',
  warning: 'wired.ui.configuration.title.1',
  confirmation: 'wired.ui.configuration.title.2',
  keyboard: 'wired.ui.configuration.title.3',
  choices: 'wired.ui.configuration.title.5',
} as const;

const DESCRIPTION_KEYS = {
  message: 'wired.ui.editor.description',
  keyboard: 'wired.ui.keyboard.editor.description',
} as const;

const WIDTHS = { notification: 400, warning: 400, confirmation: 400, keyboard: 460, choices: 580 };

export const ScreenSetupForm = (props: ScreenSetupFormProps) => {
  const readText = useWindowTexts();
  const [draft, setDraft] = createSignal(() => props.screen);
  const change = (part: Partial<WiredScreen>): void => {
    setDraft((screen) => ({ ...screen, ...part }));
  };
  const titled = {
    get title() {
      return draft().title;
    },
    onTitle: (title: string): void => change({ title }),
  };
  const changeContent = (content: WiredScreen['content']): void => change({ content });
  const kind = () => props.screen.content.kind;
  return (
    <WiredFormWindow
      title={readText(TITLE_KEYS[kind()])}
      width={WIDTHS[kind()]}
      canSave
      onSave={() => props.onSave(draft())}
      onClose={props.onClose}
    >
      <Show
        when={readChoices(draft())}
        fallback={
          <WindowSections
            description={readText(DESCRIPTION_KEYS[kind() === 'keyboard' ? 'keyboard' : 'message'])}
            group={draft().group}
            onGroup={(group) => change({ group })}
          >
            <Show when={readMessage(draft())}>
              {(message) => <MessageEditor {...titled} message={message()} onMessage={changeContent} />}
            </Show>
            <Show when={readKeyboard(draft())}>
              {(keyboard) => <KeyboardEditor {...titled} keyboard={keyboard()} onKeyboard={changeContent} />}
            </Show>
          </WindowSections>
        }
      >
        {(content) => <ChoicesEditor {...titled} content={content()} onContent={changeContent} />}
      </Show>
    </WiredFormWindow>
  );
};
