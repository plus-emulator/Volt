import type { Preferences, WiredScreens as Screens } from '@volt/world';
import { For, Match, Switch } from 'solid-js';
import type { ChatField } from '../chat-field.ts';
import { followSource } from '../follow-source.ts';
import type { ScreenControls } from '../wired-room-controls.ts';
import { ChoicesScreen } from './choices-screen.tsx';
import { KeyboardScreen } from './keyboard-screen.tsx';
import { MessageScreen } from './message-screen.tsx';
import { readChoices, readKeyboard, readMessage } from './read-content.ts';

interface WiredScreensProps {
  readonly chat: ChatField;
  readonly preferences: Preferences;
  readonly snapshot: Screens;
  readonly hasCameraBars: boolean;
  readonly controls: ScreenControls;
}

export const WiredScreens = (props: WiredScreensProps) => {
  const shown = followSource(props.snapshot, (screens) => screens.shown);
  const keyboardLayout = followSource(props.preferences, (preferences) => preferences.keyboardLayout);
  return (
    <For each={shown()}>
      {(screen) => {
        const answer = (input: string): void => props.controls.answer(screen.furnitureId, input);
        return (
          <Switch>
            <Match when={readMessage(screen)}>
              {(message) => <MessageScreen title={screen.title} message={message()} onAnswer={answer} />}
            </Match>
            <Match when={readChoices(screen)}>
              {(content) => (
                <ChoicesScreen
                  title={screen.title}
                  choices={content().choices}
                  isAboveCameraBar={props.hasCameraBars}
                  onAnswer={answer}
                />
              )}
            </Match>
            <Match when={readKeyboard(screen)}>
              {(keyboard) => (
                <KeyboardScreen
                  chat={props.chat}
                  title={screen.title}
                  keyboard={keyboard()}
                  layout={keyboardLayout()}
                  onAnswer={answer}
                  onClose={() => props.controls.close(screen.furnitureId)}
                />
              )}
            </Match>
          </Switch>
        );
      }}
    </For>
  );
};
