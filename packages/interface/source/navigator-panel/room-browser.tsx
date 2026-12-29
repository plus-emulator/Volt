import { createEffect, onSettled, Show } from 'solid-js';
import { followSource } from '../follow-source.ts';
import type { NavigatorControls } from '../navigator-controls.ts';
import { PushButton } from '../push-button/push-button.tsx';
import { TabBar } from '../tab-bar/tab-bar.tsx';
import styles from './navigator-panel.module.css';
import { RoomSections } from './room-sections.tsx';
import { SavedSearches } from './saved-searches.tsx';
import { SearchBar } from './search-bar.tsx';

const TYPING_PAUSE_MILLISECONDS = 250;
const CATEGORIES = [
  { value: 'official_view', title: 'Public' },
  { value: 'hotel_view', title: 'All rooms' },
  { value: 'roomads_view', title: 'Events' },
  { value: 'myworld_view', title: 'My world' },
];

interface RoomBrowserProps {
  readonly controls: NavigatorControls;
  readonly onCreate: () => void;
}

export const RoomBrowser = (props: RoomBrowserProps) => {
  const { changeSearch, enterRoom, navigator, search, searchRooms } = props.controls;
  const foundRooms = followSource(navigator, (source) => source.foundRooms);
  const homeRoomId = followSource(navigator, (source) => source.homeRoomId);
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
        onChoose={(category) => changeSearch({ ...search(), category })}
      />
      <div class={styles['search']}>
        <SearchBar controls={props.controls} />
        <div class={styles['results']}>
          <SavedSearches
            controls={props.controls}
            nameCategory={(category) => CATEGORIES.find(({ value }) => value === category)?.title}
          />
          <Show when={findShownRooms()} fallback={<p>Loading rooms…</p>}>
            {(shownRooms) => <RoomSections sections={shownRooms().sections} controls={props.controls} />}
          </Show>
        </div>
        <div class={styles['buttons']}>
          <button class={styles['create']} type="button" onClick={() => props.onCreate()}>
            Create a room
          </button>
          <Show when={homeRoomId() > 0}>
            <PushButton onPress={() => enterRoom(homeRoomId())}>Go home</PushButton>
          </Show>
        </div>
      </div>
    </div>
  );
};
