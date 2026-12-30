import type { WiredScreen } from '@volt/world';
import { createSignal, Match, Show, Switch } from 'solid-js';
import { ButtonRow } from '../button-row/button-row.tsx';
import { LabelledField } from '../labelled-field/labelled-field.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import { TextField } from '../text-field/text-field.tsx';
import { readChoices, readKeyboard, readMessage } from '../wired-screens/read-content.ts';
import { useWindowTexts } from '../window-texts.tsx';
import { TITLE_KEYS } from '../wired-screens/usual-texts.ts';
import { ChoicesFields } from './choices-fields.tsx';
import { GroupField } from './group-field.tsx';
import { KeyboardFields } from './keyboard-fields.tsx';
import { MessageFields } from './message-fields.tsx';

interface ScreenSetupFormProps {
  readonly screen: WiredScreen;
  readonly onSave: (screen: WiredScreen) => void;
  readonly onClose: () => void;
}

const LONGEST_TITLE = 80;

export const ScreenSetupForm = (props: ScreenSetupFormProps) => {
  const readText = useWindowTexts();
  const [draft, setDraft] = createSignal(() => props.screen);
  const change = (part: Partial<WiredScreen>): void => {
    setDraft((screen) => ({ ...screen, ...part }));
  };
  const changeContent = (content: WiredScreen['content']): void => change({ content });
  return (
    <>
      <LabelledField title={readText('wired.ui.title')}>
        <TextField
          type="text"
          label={readText('wired.ui.title')}
          hint={draft().content.kind === 'keyboard' ? '' : readText(TITLE_KEYS[draft().content.kind])}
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
        <GroupField group={draft().group} onChange={(group) => change({ group })} />
      </Show>
      <ButtonRow>
        <PushButton onPress={props.onClose}>{readText('cancel')}</PushButton>
        <PushButton isMainAction onPress={() => props.onSave(draft())}>
          {readText('wiredfurni.ready')}
        </PushButton>
      </ButtonRow>
    </>
  );
};
