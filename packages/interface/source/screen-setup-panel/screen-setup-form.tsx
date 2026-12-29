import type { WiredScreen } from '@volt/world';
import { createSignal, Match, Show, Switch } from 'solid-js';
import { ButtonRow } from '../button-row/button-row.tsx';
import { LabelledField } from '../labelled-field/labelled-field.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import { TextField } from '../text-field/text-field.tsx';
import { readChoices, readKeyboard, readMessage } from '../wired-screens/read-content.ts';
import { USUAL_TEXTS } from '../wired-screens/usual-texts.ts';
import { ChoicesFields } from './choices-fields.tsx';
import { KeyboardFields } from './keyboard-fields.tsx';
import { MessageFields } from './message-fields.tsx';

interface ScreenSetupFormProps {
  readonly screen: WiredScreen;
  readonly onSave: (screen: WiredScreen) => void;
  readonly onClose: () => void;
}

const LONGEST_TITLE = 80;
const LONGEST_GROUP = 64;

export const ScreenSetupForm = (props: ScreenSetupFormProps) => {
  const [draft, setDraft] = createSignal(() => props.screen);
  const change = (part: Partial<WiredScreen>): void => {
    setDraft((screen) => ({ ...screen, ...part }));
  };
  const changeContent = (content: WiredScreen['content']): void => change({ content });
  return (
    <>
      <LabelledField title="Title">
        <TextField
          type="text"
          label={USUAL_TEXTS[draft().content.kind].title}
          text={draft().title}
          longestText={LONGEST_TITLE}
          onInput={(title) => change({ title })}
        />
      </LabelledField>
      <Switch>
        <Match when={readMessage(draft())}>
          {(message) => <MessageFields message={message()} onChange={changeContent} />}
        </Match>
        <Match when={readKeyboard(draft())}>
          {(keyboard) => <KeyboardFields keyboard={keyboard()} onChange={changeContent} />}
        </Match>
        <Match when={readChoices(draft())}>
          {(content) => <ChoicesFields content={content()} onChange={changeContent} />}
        </Match>
      </Switch>
      <Show when={!readChoices(draft())}>
        <LabelledField title="Group, of which one window is open at a time">
          <TextField
            type="text"
            label="No group"
            text={draft().group}
            longestText={LONGEST_GROUP}
            onInput={(group) => change({ group })}
          />
        </LabelledField>
      </Show>
      <ButtonRow>
        <PushButton onPress={props.onClose}>Cancel</PushButton>
        <PushButton isMainAction onPress={() => props.onSave(draft())}>
          Save
        </PushButton>
      </ButtonRow>
    </>
  );
};
