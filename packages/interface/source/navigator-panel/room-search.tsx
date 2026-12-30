import { Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { followSearch } from '../follow-search.ts';
import { followSource } from '../follow-source.ts';
import type { NavigatorControls } from '../navigator-controls.ts';
import { TabBar } from '../tab-bar/tab-bar.tsx';
import { nameSection } from './name-section.ts';
import { NavigatorFooter } from './navigator-footer.tsx';
import styles from './navigator-panel.module.css';
import { RoomSections } from './room-sections.tsx';
import { SavedSearches } from './saved-searches.tsx';
import { SearchBar } from './search-bar.tsx';

const TABS = ['official_view', 'hotel_view', 'roomads_view', 'myworld_view'].map((value) => ({
  value,
  title: nameSection(value),
}));

interface RoomSearchProps {
  readonly controls: NavigatorControls;
  readonly onCreate: () => void;
  readonly onClose: () => void;
}

export const RoomSearch = (props: RoomSearchProps) => {
  const { choices, navigator, searchRooms } = props.controls;
  const search = followSource(navigator, (source) => source.search);
  const foundRooms = followSource(navigator, (source) => source.foundRooms);
  const findShownRooms = () => (foundRooms()?.category === search().category ? foundRooms() : undefined);
  const hasSavedSearches = followSource(navigator, ({ window }) => window.isPaneOpen);
  const toggleSavedSearches = (): void =>
    choices.rememberWindow({ ...navigator.window, isPaneOpen: !hasSavedSearches() });

  followSearch(search, searchRooms);

  return (
    <div class={styles['navigator']}>
      <nav class={styles['shelf']}>
        <button
          class={styles['saved']}
          type="button"
          title="Toggle visibility of the left panel"
          aria-label="Saved searches"
          aria-expanded={hasSavedSearches() ? 'true' : 'false'}
          onClick={toggleSavedSearches}
        >
          <ArtIcon name="save-search" title="★" />
        </button>
        <TabBar
          tabs={TABS}
          chosen={search().category}
          onChoose={(category) => navigator.changeSearch({ category, query: '' })}
        />
      </nav>
      <div class={styles['body']}>
        <Show when={hasSavedSearches()}>
          <SavedSearches controls={props.controls} />
        </Show>
        <div class={styles['search']}>
          <SearchBar controls={props.controls} />
          <div class={styles['results']}>
            <Show when={findShownRooms()} fallback={<p class={styles['notice']}>Loading rooms…</p>}>
              {(shownRooms) => <RoomSections found={shownRooms()} controls={props.controls} />}
            </Show>
          </div>
          <NavigatorFooter {...props} />
        </div>
      </div>
    </div>
  );
};
