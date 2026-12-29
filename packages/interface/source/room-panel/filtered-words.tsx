import { createSignal, onSettled } from 'solid-js';
import { followSource } from '../follow-source.ts';
import type { OwnershipControls } from '../ownership-controls.ts';
import { PushButton } from '../push-button/push-button.tsx';
import { TextField } from '../text-field/text-field.tsx';
import { RemovableList } from './removable-list.tsx';
import styles from './room-panel.module.css';

interface FilteredWordsProps {
  readonly controls: OwnershipControls;
}

const LONGEST_WORD = 15;
const MOST_WORDS = 100;

export const FilteredWords = (props: FilteredWordsProps) => {
  const [draft, setDraft] = createSignal('');
  const words = followSource(props.controls.ownership, ({ filteredWords }) => filteredWords.map((name) => ({ name })));
  const word = () => draft().trim();
  const findProblem = (): string => {
    if (words().length >= MOST_WORDS) return `The filter is full: it holds ${MOST_WORDS} words.`;
    const isKnown = words().some(({ name }) => name.toLowerCase() === word().toLowerCase());
    return isKnown ? 'The filter has this word already.' : '';
  };
  const canAdd = () => word() !== '' && findProblem() === '';
  const add = (): void => {
    if (!canAdd()) return;
    props.controls.changeFilteredWord(word(), true);
    setDraft('');
  };

  onSettled(props.controls.requestFilteredWords);

  return (
    <>
      <p class={styles['hint']}>{findProblem() || 'The chat of this room shows Bobba in place of these words.'}</p>
      <div class={styles['entry']}>
        <TextField
          type="text"
          label="Word to filter"
          text={draft()}
          longestText={LONGEST_WORD}
          onInput={setDraft}
          onEnter={add}
        />
        <PushButton isDisabled={!canAdd()} onPress={add}>
          Add
        </PushButton>
      </div>
      <div class={styles['list']}>
        <RemovableList
          entries={words()}
          emptyText="No words yet."
          buttonTitle="Remove"
          onRemove={({ name }) => props.controls.changeFilteredWord(name, false)}
        />
      </div>
    </>
  );
};
