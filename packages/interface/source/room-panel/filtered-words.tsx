import { createMemo, createSignal, onSettled } from 'solid-js';
import { followSource } from '../follow-source.ts';
import { NameList } from '../name-list/name-list.tsx';
import type { OwnershipControls } from '../ownership-controls.ts';
import { PushButton } from '../push-button/push-button.tsx';
import { TextField } from '../text-field/text-field.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './filtered-words.module.css';

interface FilteredWordsProps {
  readonly controls: OwnershipControls;
}

const SAMPLE_WORD = 'bobba';
const LONGEST_WORD = 15;
const MOST_WORDS = 100;

export const FilteredWords = (props: FilteredWordsProps) => {
  const text = useWindowTexts();
  const { commands, ownership } = props.controls;
  const [draft, setDraft] = createSignal(SAMPLE_WORD);
  const [chosenName, setChosenName] = createSignal<string | undefined>();
  const filteredWords = followSource(ownership, (source) => source.filteredWords);
  const words = createMemo(() => filteredWords().map((name) => ({ name })));
  const word = () => draft().trim();
  const canAdd = (): boolean => {
    const isKnown = words().some(({ name }) => name.toLowerCase() === word().toLowerCase());
    return word() !== '' && words().length < MOST_WORDS && !isKnown;
  };
  const add = (): void => {
    if (!canAdd()) return;
    commands.changeFilteredWord(word(), true);
    setDraft(SAMPLE_WORD);
  };
  const remove = (): void => {
    const name = chosenName();
    if (name !== undefined) commands.changeFilteredWord(name, false);
    setChosenName(undefined);
  };

  onSettled(commands.requestFilteredWords);

  return (
    <div class={styles['filter']}>
      <div class={styles['word']}>
        <TextField
          type="text"
          label={text('navigator.roomsettings.roomfilter')}
          hint=""
          text={draft()}
          longestText={LONGEST_WORD}
          onInput={setDraft}
          onEnter={add}
        />
      </div>
      <PushButton onPress={add}>{text('navigator.roomsettings.roomfilter.addword')}</PushButton>
      <NameList entries={words()} chosenName={chosenName()} onPress={({ name }) => setChosenName(name)} />
      <PushButton onPress={remove}>{text('navigator.roomsettings.roomfilter.removeword')}</PushButton>
    </div>
  );
};
