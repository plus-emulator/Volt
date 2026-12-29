import { joinRoomQuery, type RoomFilter, splitRoomQuery } from '@volt/world';
import { followSource } from '../follow-source.ts';
import type { NavigatorControls } from '../navigator-controls.ts';
import { PushButton } from '../push-button/push-button.tsx';
import { SelectField, type SelectOption } from '../select-field/select-field.tsx';
import { TextField } from '../text-field/text-field.tsx';
import styles from './navigator-panel.module.css';

const LONGEST_QUERY = 100;

interface SearchBarProps {
  readonly controls: NavigatorControls;
}

const FILTERS: readonly SelectOption<RoomFilter>[] = [
  { value: '', title: 'Anything' },
  { value: 'roomname', title: 'Room name' },
  { value: 'owner', title: 'Owner' },
  { value: 'tag', title: 'Tag' },
  { value: 'group', title: 'Group' },
];

export const SearchBar = (props: SearchBarProps) => {
  const { choices, navigator, searchRooms } = props.controls;
  const search = followSource(navigator, (source) => source.search);
  const savedSearches = followSource(navigator, (source) => source.savedSearches);
  const wanted = () => splitRoomQuery(search().query);
  const changeQuery = (change: Partial<ReturnType<typeof wanted>>): void =>
    navigator.changeSearch({ ...search(), query: joinRoomQuery({ ...wanted(), ...change }) });
  const isSaved = () =>
    savedSearches().some(({ category, query }) => category === search().category && query === search().query);
  return (
    <div class={styles['query']}>
      <SelectField
        isTitleHidden
        title="Search in"
        options={FILTERS}
        value={wanted().filter}
        onChange={(filter) => changeQuery({ filter })}
      />
      <TextField
        type="search"
        label="Search rooms"
        longestText={LONGEST_QUERY}
        text={wanted().text}
        onInput={(text) => changeQuery({ text })}
      />
      <PushButton isDisabled={wanted().text === '' || isSaved()} onPress={() => choices.saveSearch(search())}>
        Save
      </PushButton>
      <PushButton label="Search again" onPress={() => searchRooms(search())}>
        ↻
      </PushButton>
    </div>
  );
};
