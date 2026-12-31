import { joinRoomQuery, type RoomFilter, type RoomSearch, splitRoomQuery } from '@volt/world';
import { createMemo, Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { followSource } from '../follow-source.ts';
import type { NavigatorControls } from '../navigator-controls.ts';
import { loadPanelArt } from '../panel-art.ts';
import { PushButton } from '../push-button/push-button.tsx';
import { SelectField, type SelectOption } from '../select-field/select-field.tsx';
import { TextField } from '../text-field/text-field.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './navigator-panel.module.css';
import type { WindowTextKey } from '../window-text-keys/window-text-keys.ts';

const LONGEST_QUERY = 100;

interface SearchBarProps {
  readonly controls: NavigatorControls;
  readonly onRepeat: (search: RoomSearch) => void;
}

const FILTERS: readonly (SelectOption<RoomFilter> & { readonly title: WindowTextKey })[] = [
  { value: '', title: 'navigator.filter.anything' },
  { value: 'roomname', title: 'navigator.filter.room.name' },
  { value: 'owner', title: 'navigator.filter.owner' },
  { value: 'tag', title: 'navigator.filter.tag' },
  { value: 'group', title: 'navigator.filter.group' },
];

const RepeatButton = (props: { readonly onPress: () => void }) => {
  loadPanelArt('clear-search');
  return (
    <PushButton isMainAction label="Search again" onPress={props.onPress}>
      <ArtIcon name="search-again" title="↻" />
    </PushButton>
  );
};

export const SearchBar = (props: SearchBarProps) => {
  const { navigator } = props.controls;
  const readText = useWindowTexts();
  const filters = createMemo(() => FILTERS.map(({ title, value }) => ({ value, title: readText(title) })));
  const search = followSource(navigator, (source) => source.search);
  const wanted = () => splitRoomQuery(search().query);
  const changeQuery = (change: Partial<ReturnType<typeof wanted>>): void =>
    navigator.changeSearch({ ...search(), query: joinRoomQuery({ ...wanted(), ...change }) });
  return (
    <div class={styles['query']}>
      <SelectField
        isTitleHidden
        title={readText('navigator.tooltip.filter.type')}
        options={filters()}
        value={wanted().filter}
        onChange={(filter) => changeQuery({ filter })}
      />
      <span class={styles['field']}>
        <TextField
          type="search"
          label={readText('navigator.filter.input.placeholder')}
          longestText={LONGEST_QUERY}
          text={wanted().text}
          onInput={(text) => changeQuery({ text })}
        />
      </span>
      <Show when={wanted().text !== ''}>
        <RepeatButton onPress={() => props.onRepeat(search())} />
      </Show>
    </div>
  );
};
