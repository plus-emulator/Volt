import { followSource } from '../follow-source.ts';
import type { NavigatorControls } from '../navigator-controls.ts';
import { PushButton } from '../push-button/push-button.tsx';
import { TextField } from '../text-field/text-field.tsx';
import styles from './navigator-panel.module.css';

interface SearchBarProps {
  readonly controls: NavigatorControls;
}

export const SearchBar = (props: SearchBarProps) => {
  const { changeSearch, choices, navigator, search } = props.controls;
  const savedSearches = followSource(navigator, (source) => source.savedSearches);
  const isSaved = () =>
    savedSearches().some(({ category, query }) => category === search().category && query === search().query);
  return (
    <div class={styles['query']}>
      <TextField
        type="search"
        label="Search rooms"
        text={search().query}
        onInput={(query) => changeSearch({ ...search(), query })}
      />
      <PushButton isDisabled={search().query === '' || isSaved()} onPress={() => choices.saveSearch(search())}>
        Save
      </PushButton>
    </div>
  );
};
