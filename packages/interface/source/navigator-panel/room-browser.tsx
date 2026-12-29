import { createEffect, onSettled, Show } from 'solid-js';
import { followSource } from '../follow-source.ts';
import type { NavigatorControls } from '../navigator-controls.ts';
import { TabBar } from '../tab-bar/tab-bar.tsx';
import { NavigatorFooter } from './navigator-footer.tsx';
import styles from './navigator-panel.module.css';
import { RoomSections } from './room-sections.tsx';
import { SavedSearches } from './saved-searches.tsx';
import { SearchBar } from './search-bar.tsx';

const EVENTS_CATEGORY = 'roomads_view';
const TYPING_PAUSE_MILLISECONDS = 250;
const CATEGORIES = [
  { value: 'official_view', title: 'Public' },
  { value: 'hotel_view', title: 'All rooms' },
  { value: EVENTS_CATEGORY, title: 'Events' },
  { value: 'myworld_view', title: 'My world' },
];

interface RoomBrowserProps {
  readonly controls: NavigatorControls;
  readonly onCreate: () => void;
}

export const RoomBrowser = (props: RoomBrowserProps) => {
  const { navigator, searchRooms } = props.controls;
  const search = followSource(navigator, (source) => source.search);
  const foundRooms = followSource(navigator, (source) => source.foundRooms);
  const findShownRooms = () => (foundRooms()?.category === search().category ? foundRooms() : undefined);

  createEffect(search, (wanted) => {
    const timer = setTimeout(() => searchRooms(wanted), wanted.query === '' ? 0 : TYPING_PAUSE_MILLISECONDS);
    return () => clearTimeout(timer);
  });

  onSettled(props.controls.choices.requestChoices);

  return (
    <div class={styles['navigator']}>
      <TabBar
        tabs={CATEGORIES}
        chosen={search().category}
        onChoose={(category) => navigator.changeSearch({ category, query: '' })}
      />
      <div class={styles['search']}>
        <SearchBar controls={props.controls} />
        <div class={styles['results']}>
          <SavedSearches
            controls={props.controls}
            nameCategory={(category) => CATEGORIES.find(({ value }) => value === category)?.title}
          />
          <Show when={findShownRooms()} fallback={<p>Loading rooms…</p>}>
            {(shownRooms) => (
              <RoomSections
                sections={shownRooms().sections}
                hasEventNames={shownRooms().category === EVENTS_CATEGORY}
                controls={props.controls}
              />
            )}
          </Show>
        </div>
        <NavigatorFooter {...props} />
      </div>
    </div>
  );
};
