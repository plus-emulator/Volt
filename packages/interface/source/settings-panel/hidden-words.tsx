import { createMemo, createSignal, onSettled } from 'solid-js';
import { followSource } from '../follow-source.ts';
import { NameList } from '../name-list/name-list.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import type { SafetyControls } from '../safety-controls.ts';
import { TextField } from '../text-field/text-field.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './hidden-words.module.css';
import { SettingsFrame } from './settings-frame.tsx';

interface HiddenWordsProps {
  readonly controls: Pick<SafetyControls, 'commands' | 'hiddenWords'>;
  readonly onClose: () => void;
}

const LONGEST_WORD = 30;

export const HiddenWords = (props: HiddenWordsProps) => {
  const readText = useWindowTexts();
  const { commands, hiddenWords } = props.controls;
  const [draft, setDraft] = createSignal('');
  const [chosenWord, setChosenWord] = createSignal<string>();
  const words = followSource(hiddenWords, (source) => source.words);
  const entries = createMemo(() => [...words()].map((name) => ({ name })));
  const add = (): void => {
    const word = draft().trim();
    if (word === '' || words().has(word)) return;
    commands.hideWord(word);
    setDraft('');
  };
  const remove = (): void => {
    const word = chosenWord();
    if (word !== undefined) commands.showWord(word);
    setChosenWord(undefined);
  };

  onSettled(commands.requestHiddenWords);

  return (
    <SettingsFrame name="words" title={readText('word_filter.settings.title')} onClose={props.onClose}>
      <div class={styles['words']}>
        <div class={styles['word']}>
          <TextField
            type="text"
            label={readText('word_filter.settings.title')}
            hint=""
            text={draft()}
            longestText={LONGEST_WORD}
            onInput={setDraft}
            onEnter={add}
          />
        </div>
        <PushButton onPress={add}>{readText('navigator.roomsettings.roomfilter.addword')}</PushButton>
        <div class={styles['list']}>
          <NameList entries={entries()} chosenName={chosenWord()} onPress={({ name }) => setChosenWord(name)} />
        </div>
        <div class={styles['remove']}>
          <PushButton isDisabled={chosenWord() === undefined} onPress={remove}>
            {readText('navigator.roomsettings.roomfilter.removeword')}
          </PushButton>
        </div>
      </div>
    </SettingsFrame>
  );
};
